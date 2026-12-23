/**
 * 阿里云 ESA「函数和 Pages」边缘函数入口 — 星河圣诞夜 3D 贺卡短链与防白嫖口令服务
 *
 * 部署与初始化说明：
 * 1. 在阿里云 ESA 控制台 ->「边缘计算和 AI -> KV 存储」创建名为 `xmas_gifts` 的存储空间。
 * 2. 在 `xmas_gifts` 中新增一条 Key 为 `sys_admin_secret` 的文本记录，Value 设为你的私有管理员密钥
 *    （或配置环境变量 `ADMIN_SECRET`）。切勿将管理员密钥提交到代码仓库。
 * 3. 调用 `POST /api/admin/codes`（请求头携带 `X-Admin-Secret`）即可批量生成「一码绑一卡」专属制作链接。
 */

const KV_NAMESPACE = "xmas_gifts";
// 阿里云 ESA EdgeKV 单条 Value 上限为 1.8 MB，这里留安全余量至 1.72 MB
const MAX_VALUE_BYTES = 1720000;
const ID_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz"; // 去除易混淆的 0/o/1/l/i
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // 去除易混淆的 0/O/1/I/L

const ITEM_LIMITS = {
  letter: 3,
  photo: 2,
  gift: 3,
  voice: 2
};
const MAX_TOTAL_ITEMS = 10;
const LETTER_MAX_CHARS = 200;
const MAX_GIFT_BOXES = 1;
const MAX_PHOTO_DATAURL_BYTES = 380000;
const MAX_BOX_PHOTO_DATAURL_BYTES = 280000;
const MAX_VOICE_DATAURL_BYTES = 280000;

const DEFAULT_MAX_EDITS = 20;
const DEFAULT_EDIT_WINDOW_HOURS = 168; // 首次封缄后 7 天内可修改
const ADMIN_SECRET_KV_KEY = "sys_admin_secret";
const ALLOWED_SCENES = new Set(["christmas", "newyear", "spring"]);
const ALLOWED_TIERS = new Set(["pro", "lite"]);

const encoder = new TextEncoder();

function byteLengthOf(str) {
  return encoder.encode(String(str || "")).length;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Admin-Secret",
      ...extraHeaders
    }
  });
}

function randomFromAlphabet(alphabet, len) {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += alphabet[buf[i] % alphabet.length];
  }
  return out;
}

function generateShortId(len = 8) {
  return randomFromAlphabet(ID_ALPHABET, len);
}

function generateRedeemCode(len = 8) {
  return randomFromAlphabet(CODE_ALPHABET, len);
}

function normalizeCode(raw) {
  const cleaned = String(raw || "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (!/^[A-Z0-9]{6,24}$/.test(cleaned)) return "";
  return cleaned;
}

function formatDisplayCode(code) {
  if (typeof code === "string" && code.length === 8) {
    return `${code.slice(0, 4)}-${code.slice(4)}`;
  }
  return String(code || "");
}

function normalizeScene(raw) {
  const s = String(raw || "christmas").trim().toLowerCase();
  return ALLOWED_SCENES.has(s) ? s : "christmas";
}

function safeEqual(a, b) {
  const sa = String(a || "");
  const sb = String(b || "");
  if (!sa || !sb || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function getEdgeKv() {
  if (typeof EdgeKV === "undefined") {
    throw new Error("EDGE_KV_UNAVAILABLE: 请在阿里云 ESA 边缘函数环境运行，并确认已创建 KV 存储空间 " + KV_NAMESPACE);
  }
  return new EdgeKV({ namespace: KV_NAMESPACE });
}

async function getAdminSecret(kv, env) {
  const fromEnv = (env && typeof env.ADMIN_SECRET === "string") ? env.ADMIN_SECRET.trim() : "";
  if (fromEnv) return fromEnv;
  try {
    const fromKv = await kv.get(ADMIN_SECRET_KV_KEY, { type: "text" });
    return typeof fromKv === "string" ? fromKv.trim() : "";
  } catch {
    return "";
  }
}

async function checkAdminAuth(request, kv, env, bodySecret = "") {
  const configuredSecret = await getAdminSecret(kv, env);
  if (!configuredSecret) {
    return { configured: false, ok: false };
  }
  const provided = String(request.headers.get("X-Admin-Secret") || bodySecret || "").trim();
  return { configured: true, ok: safeEqual(provided, configuredSecret) };
}

function isCustomDataImage(val) {
  return typeof val === "string" && val.startsWith("data:image/") && !val.startsWith("data:image/svg");
}

function validatePayload(payload, tier) {
  if (!payload || !Array.isArray(payload.items)) {
    return { ok: false, status: 400, error: "MISSING_ITEMS", detail: "缺少树上惊喜内容" };
  }
  if (payload.items.length < 1 || payload.items.length > MAX_TOTAL_ITEMS) {
    return {
      ok: false,
      status: 400,
      error: "INVALID_ITEM_COUNT",
      detail: `树上惊喜数量需在 1–${MAX_TOTAL_ITEMS} 之间`
    };
  }

  const counts = { letter: 0, photo: 0, gift: 0, voice: 0 };

  for (let i = 0; i < payload.items.length; i++) {
    const it = payload.items[i];
    if (!it || typeof it !== "object") {
      return { ok: false, status: 400, error: "INVALID_ITEM", detail: `第 ${i + 1} 项数据无效` };
    }
    const t = it.type;
    if (!Object.prototype.hasOwnProperty.call(counts, t)) {
      return { ok: false, status: 400, error: "UNKNOWN_ITEM_TYPE", detail: `未知挂件类型：${String(t)}` };
    }
    counts[t]++;

    if (t === "letter") {
      if (counts.letter > ITEM_LIMITS.letter) {
        return { ok: false, status: 400, error: "TOO_MANY_LETTERS", detail: `寄语最多 ${ITEM_LIMITS.letter} 条` };
      }
      if (String(it.text || "").length > LETTER_MAX_CHARS) {
        return {
          ok: false,
          status: 400,
          error: "LETTER_TOO_LONG",
          detail: `每条寄语最多 ${LETTER_MAX_CHARS} 字`
        };
      }
    } else if (t === "photo") {
      if (counts.photo > ITEM_LIMITS.photo) {
        return { ok: false, status: 400, error: "TOO_MANY_PHOTOS", detail: `照片挂件最多 ${ITEM_LIMITS.photo} 个` };
      }
      if (isCustomDataImage(it.photo)) {
        if (tier === "lite") {
          return { ok: false, status: 403, error: "TIER_MEDIA_NOT_ALLOWED", detail: "当前轻享版口令不含照片上传" };
        }
        if (byteLengthOf(it.photo) > MAX_PHOTO_DATAURL_BYTES) {
          return { ok: false, status: 413, error: "PHOTO_TOO_LARGE", detail: "单张照片体积过大，请重新压缩上传" };
        }
      }
    } else if (t === "gift") {
      if (counts.gift > ITEM_LIMITS.gift) {
        return { ok: false, status: 400, error: "TOO_MANY_GIFTS", detail: `礼盒挂件最多 ${ITEM_LIMITS.gift} 个` };
      }
      if (it.boxes !== undefined) {
        if (!Array.isArray(it.boxes) || it.boxes.length > MAX_GIFT_BOXES) {
          return { ok: false, status: 400, error: "TOO_MANY_GIFT_BOXES", detail: "每个礼盒仅包含 1 个盲盒内容" };
        }
        for (let b = 0; b < it.boxes.length; b++) {
          const box = it.boxes[b];
          if (box && isCustomDataImage(box.photo)) {
            if (tier === "lite") {
              return { ok: false, status: 403, error: "TIER_MEDIA_NOT_ALLOWED", detail: "当前轻享版口令不含图片上传" };
            }
            if (byteLengthOf(box.photo) > MAX_BOX_PHOTO_DATAURL_BYTES) {
              return { ok: false, status: 413, error: "PHOTO_TOO_LARGE", detail: "礼盒实物图体积过大，请重新压缩上传" };
            }
          }
        }
      }
    } else if (t === "voice") {
      if (counts.voice > ITEM_LIMITS.voice) {
        return { ok: false, status: 400, error: "TOO_MANY_VOICES", detail: `语音挂件最多 ${ITEM_LIMITS.voice} 个` };
      }
      if (typeof it.audio === "string" && it.audio.length > 0) {
        if (tier === "lite") {
          return { ok: false, status: 403, error: "TIER_MEDIA_NOT_ALLOWED", detail: "当前轻享版口令不含语音录制" };
        }
        if (byteLengthOf(it.audio) > MAX_VOICE_DATAURL_BYTES) {
          return { ok: false, status: 413, error: "VOICE_TOO_LARGE", detail: "单段语音体积过大，请适当缩短录音时长" };
        }
      }
    }
  }

  return { ok: true };
}

function computeCodeStatus(rec, now = Date.now()) {
  const maxEdits = Number.isFinite(rec.maxEdits) ? rec.maxEdits : DEFAULT_MAX_EDITS;
  const editCount = Number.isFinite(rec.editCount) ? rec.editCount : 0;
  const editWindowHours = Number.isFinite(rec.editWindowHours) ? rec.editWindowHours : DEFAULT_EDIT_WINDOW_HOURS;
  const firstSealedAt = rec.firstSealedAt || null;
  const remainingEdits = Math.max(0, maxEdits - editCount);
  const editDeadline = (firstSealedAt && editWindowHours > 0)
    ? firstSealedAt + editWindowHours * 3600000
    : null;
  const windowExpired = Boolean(editDeadline && now > editDeadline);
  const canEdit = !rec.disabled && remainingEdits > 0 && !windowExpired;
  return {
    editCount,
    maxEdits,
    remainingEdits,
    firstSealedAt,
    editWindowHours,
    editDeadline,
    windowExpired,
    canEdit
  };
}

async function readJsonBody(request, maxBytes = MAX_VALUE_BYTES) {
  let rawBody = "";
  try {
    rawBody = await request.text();
  } catch {
    return { ok: false, status: 400, error: "BODY_READ_ERROR" };
  }
  const actualBytes = byteLengthOf(rawBody);
  if (!rawBody) {
    return { ok: false, status: 400, error: "EMPTY_BODY" };
  }
  if (actualBytes > maxBytes) {
    return { ok: false, status: 413, error: "PAYLOAD_TOO_LARGE", maxBytes, actualBytes };
  }
  try {
    return { ok: true, body: JSON.parse(rawBody), actualBytes };
  } catch {
    return { ok: false, status: 400, error: "INVALID_JSON" };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, X-Admin-Secret",
          "Access-Control-Max-Age": "86400"
        }
      });
    }

    if (pathname === "/christmas") {
      return new Response(null, {
        status: 301,
        headers: {
          Location: "/christmas/" + url.search,
          "Cache-Control": "public, max-age=300"
        }
      });
    }

    if (pathname === "/api/health") {
      return jsonResponse({
        ok: true,
        runtime: "aliyun-esa-edge",
        namespace: KV_NAMESPACE,
        version: 14,
        authEnabled: true,
        limits: {
          ...ITEM_LIMITS,
          letterMaxChars: LETTER_MAX_CHARS,
          maxGiftBoxes: MAX_GIFT_BOXES,
          maxValueBytes: MAX_VALUE_BYTES
        },
        ts: Date.now()
      });
    }

    // ------------------------------------------------------------------
    // 1. 口令校验与历史草稿回填: GET /api/code?code=XXXX-XXXX&scene=christmas
    // ------------------------------------------------------------------
    if (pathname === "/api/code" && request.method === "GET") {
      const code = normalizeCode(url.searchParams.get("code") || "");
      const reqScene = normalizeScene(url.searchParams.get("scene") || "christmas");
      if (!code) {
        return jsonResponse({ ok: false, error: "INVALID_CODE", detail: "口令格式不正确" }, 400);
      }

      try {
        const kv = getEdgeKv();
        const rawRec = await kv.get("code_" + code, { type: "text" });
        if (!rawRec) {
          return jsonResponse({ ok: false, error: "CODE_NOT_FOUND", detail: "未找到该定制口令，请核对是否输入有误" }, 404);
        }
        const rec = JSON.parse(rawRec);
        if (rec.disabled) {
          return jsonResponse({ ok: false, error: "CODE_DISABLED", detail: "该口令已被停用，请联系客服处理" }, 403);
        }
        const recScene = normalizeScene(rec.scene || "christmas");
        if (recScene !== reqScene) {
          return jsonResponse({ ok: false, error: "CODE_SCENE_MISMATCH", detail: "该口令不适用于当前节日贺卡" }, 403);
        }

        const statusInfo = computeCodeStatus(rec);
        let existingPayload = null;
        if (rec.giftId) {
          const rawGift = await kv.get("g_" + rec.giftId, { type: "text" });
          if (rawGift) {
            try {
              const giftObj = JSON.parse(rawGift);
              existingPayload = (giftObj && giftObj.payload) ? giftObj.payload : giftObj;
            } catch {}
          }
        }

        return jsonResponse({
          ok: true,
          code,
          displayCode: formatDisplayCode(code),
          giftId: rec.giftId,
          scene: recScene,
          tier: ALLOWED_TIERS.has(rec.tier) ? rec.tier : "pro",
          ...statusInfo,
          sealed: Boolean(existingPayload),
          existingPayload
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: "KV_READ_FAILED", detail: String(err) }, 500);
      }
    }

    // ------------------------------------------------------------------
    // 2. 贺卡读取 / 封缄: GET & POST /api/gift
    // ------------------------------------------------------------------
    if (pathname === "/api/gift") {
      // 2a. 读取收礼人专属只读贺卡: GET /api/gift?id=xxxxxxxx
      if (request.method === "GET") {
        const id = (url.searchParams.get("id") || "").trim().toLowerCase();
        if (!/^[a-z0-9_-]{6,32}$/.test(id)) {
          return jsonResponse({ ok: false, error: "INVALID_GIFT_ID" }, 400);
        }
        try {
          const kv = getEdgeKv();
          const raw = await kv.get("g_" + id, { type: "text" });
          if (raw === undefined || raw === null) {
            return jsonResponse({ ok: false, error: "GIFT_NOT_FOUND" }, 404);
          }
          return new Response(raw, {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "public, max-age=30",
              "Access-Control-Allow-Origin": "*"
            }
          });
        } catch (err) {
          return jsonResponse({ ok: false, error: "KV_READ_FAILED", detail: String(err) }, 500);
        }
      }

      // 2b. 封缄 / 原地覆盖保存贺卡: POST /api/gift
      if (request.method === "POST") {
        const parsedReq = await readJsonBody(request, MAX_VALUE_BYTES);
        if (!parsedReq.ok) {
          return jsonResponse(parsedReq, parsedReq.status);
        }

        const body = parsedReq.body || {};
        const payload = body && body.payload ? body.payload : null;
        const reqScene = normalizeScene(body.scene || "christmas");

        let kv;
        try {
          kv = getEdgeKv();
        } catch (err) {
          return jsonResponse({ ok: false, error: "KV_UNAVAILABLE", detail: String(err) }, 500);
        }

        const adminHeader = request.headers.get("X-Admin-Secret") || "";
        const bodyAdminSecret = typeof body.adminSecret === "string" ? body.adminSecret : "";
        let isAdmin = false;

        if (adminHeader || bodyAdminSecret) {
          const adminCheck = await checkAdminAuth(request, kv, env, bodyAdminSecret);
          if (!adminCheck.configured) {
            return jsonResponse({ ok: false, error: "ADMIN_SECRET_NOT_CONFIGURED" }, 503);
          }
          if (!adminCheck.ok) {
            return jsonResponse({ ok: false, error: "UNAUTHORIZED", detail: "管理员密钥无效" }, 401);
          }
          isAdmin = true;
        }

        const now = Date.now();
        let giftId = "";
        let tier = "pro";
        let codeKey = "";
        let codeRec = null;

        if (isAdmin) {
          const candidateId = String(body.giftId || "").trim().toLowerCase();
          giftId = /^[a-z0-9_-]{6,32}$/.test(candidateId) ? candidateId : generateShortId(8);
          tier = "pro";
        } else {
          const code = normalizeCode(body.code || "");
          if (!code) {
            return jsonResponse(
              { ok: false, error: "CODE_REQUIRED", detail: "请先输入有效的 8 位定制口令后再封缄生成" },
              401
            );
          }
          codeKey = "code_" + code;
          let rawRec;
          try {
            rawRec = await kv.get(codeKey, { type: "text" });
          } catch (err) {
            return jsonResponse({ ok: false, error: "KV_READ_FAILED", detail: String(err) }, 500);
          }
          if (!rawRec) {
            return jsonResponse({ ok: false, error: "CODE_NOT_FOUND", detail: "定制口令不存在，请核对后重试" }, 404);
          }
          codeRec = JSON.parse(rawRec);
          if (codeRec.disabled) {
            return jsonResponse({ ok: false, error: "CODE_DISABLED", detail: "该定制口令已被停用" }, 403);
          }
          const recScene = normalizeScene(codeRec.scene || "christmas");
          if (recScene !== reqScene) {
            return jsonResponse({ ok: false, error: "CODE_SCENE_MISMATCH", detail: "该口令不适用于当前节日贺卡" }, 403);
          }
          const statusInfo = computeCodeStatus(codeRec, now);
          if (statusInfo.remainingEdits <= 0) {
            return jsonResponse(
              { ok: false, error: "EDIT_LIMIT_REACHED", detail: `该口令已达到修改次数上限（${statusInfo.maxEdits} 次）` },
              403
            );
          }
          if (statusInfo.windowExpired) {
            return jsonResponse(
              { ok: false, error: "EDIT_WINDOW_EXPIRED", detail: "已超过首次封缄后的可修改期限（原有只读链接仍正常有效）" },
              403
            );
          }
          giftId = codeRec.giftId;
          tier = ALLOWED_TIERS.has(codeRec.tier) ? codeRec.tier : "pro";
        }

        const validation = validatePayload(payload, tier);
        if (!validation.ok) {
          return jsonResponse(
            { ok: false, error: validation.error, detail: validation.detail },
            validation.status
          );
        }

        let existingCreatedAt = now;
        try {
          const prevRaw = await kv.get("g_" + giftId, { type: "text" });
          if (prevRaw) {
            const prev = JSON.parse(prevRaw);
            if (prev && Number.isFinite(prev.createdAt)) existingCreatedAt = prev.createdAt;
          }
        } catch {}

        // 注意：g_<giftId> 中绝不写入 code 或管理员信息，确保收礼人无法反推定制口令
        const record = JSON.stringify({
          id: giftId,
          v: 14,
          scene: reqScene,
          tier,
          createdAt: existingCreatedAt,
          updatedAt: now,
          payload
        });
        const recordBytes = byteLengthOf(record);
        if (recordBytes > MAX_VALUE_BYTES) {
          return jsonResponse({ ok: false, error: "RECORD_TOO_LARGE", maxBytes: MAX_VALUE_BYTES }, 413);
        }

        try {
          await kv.put("g_" + giftId, record);

          let outMeta = {
            tier,
            editCount: null,
            maxEdits: null,
            remainingEdits: null,
            editDeadline: null
          };

          if (codeRec && codeKey) {
            const updatedCodeRec = {
              ...codeRec,
              firstSealedAt: codeRec.firstSealedAt || now,
              lastSealedAt: now,
              editCount: (Number.isFinite(codeRec.editCount) ? codeRec.editCount : 0) + 1
            };
            await kv.put(codeKey, JSON.stringify(updatedCodeRec));
            const s = computeCodeStatus(updatedCodeRec, now);
            outMeta = {
              tier,
              editCount: s.editCount,
              maxEdits: s.maxEdits,
              remainingEdits: s.remainingEdits,
              editDeadline: s.editDeadline
            };
          }

          return jsonResponse({
            ok: true,
            id: giftId,
            size: recordBytes,
            storage: "aliyun-esa-edgekv",
            ...outMeta
          });
        } catch (err) {
          return jsonResponse({ ok: false, error: "KV_WRITE_FAILED", detail: String(err) }, 500);
        }
      }

      return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
    }

    // ------------------------------------------------------------------
    // 3. 管理员批量发码: POST /api/admin/codes
    // ------------------------------------------------------------------
    if (pathname === "/api/admin/codes" && request.method === "POST") {
      const parsedReq = await readJsonBody(request, 65536);
      if (!parsedReq.ok) {
        return jsonResponse(parsedReq, parsedReq.status);
      }
      const body = parsedReq.body || {};

      let kv;
      try {
        kv = getEdgeKv();
      } catch (err) {
        return jsonResponse({ ok: false, error: "KV_UNAVAILABLE", detail: String(err) }, 500);
      }

      const adminCheck = await checkAdminAuth(request, kv, env, body.adminSecret);
      if (!adminCheck.configured) {
        return jsonResponse(
          { ok: false, error: "ADMIN_SECRET_NOT_CONFIGURED", detail: `请先在 EdgeKV ${KV_NAMESPACE} 中添加 Key: ${ADMIN_SECRET_KV_KEY}` },
          503
        );
      }
      if (!adminCheck.ok) {
        return jsonResponse({ ok: false, error: "UNAUTHORIZED", detail: "管理员密钥无效" }, 401);
      }

      const rawCount = Number.parseInt(body.count ?? 10, 10);
      const count = Math.min(50, Math.max(1, Number.isFinite(rawCount) ? rawCount : 10));
      const tier = ALLOWED_TIERS.has(body.tier) ? body.tier : "pro";
      const scene = normalizeScene(body.scene || "christmas");
      const rawMaxEdits = Number.parseInt(body.maxEdits ?? DEFAULT_MAX_EDITS, 10);
      const maxEdits = Math.min(100, Math.max(1, Number.isFinite(rawMaxEdits) ? rawMaxEdits : DEFAULT_MAX_EDITS));
      const rawWin = Number.parseInt(body.editWindowHours ?? DEFAULT_EDIT_WINDOW_HOURS, 10);
      const editWindowHours = Math.min(8760, Math.max(0, Number.isFinite(rawWin) ? rawWin : DEFAULT_EDIT_WINDOW_HOURS));
      const note = String(body.note || "").slice(0, 120);
      const defaultBase = `${url.origin}/${scene}/`;
      const baseUrl = (typeof body.baseUrl === "string" && /^https?:\/\//i.test(body.baseUrl.trim()))
        ? body.baseUrl.trim()
        : defaultBase;
      const sep = baseUrl.includes("?") ? "&" : "?";
      const now = Date.now();

      try {
        const codes = [];
        for (let i = 0; i < count; i++) {
          let code = "";
          for (let attempt = 0; attempt < 6; attempt++) {
            const candidate = generateRedeemCode(8);
            const exists = await kv.get("code_" + candidate, { type: "text" });
            if (!exists) {
              code = candidate;
              break;
            }
          }
          if (!code) {
            return jsonResponse({ ok: false, error: "CODE_COLLISION" }, 500);
          }
          const giftId = generateShortId(8);
          const rec = {
            code,
            giftId,
            scene,
            tier,
            maxEdits,
            editWindowHours,
            editCount: 0,
            firstSealedAt: null,
            lastSealedAt: null,
            createdAt: now,
            disabled: false,
            note
          };
          await kv.put("code_" + code, JSON.stringify(rec));
          const displayCode = formatDisplayCode(code);
          const createUrl = `${baseUrl}${sep}code=${code}`;
          codes.push({ code, displayCode, giftId, createUrl });
        }

        return jsonResponse({
          ok: true,
          count: codes.length,
          tier,
          scene,
          maxEdits,
          editWindowHours,
          codes,
          plainLines: codes.map((c) => c.createUrl).join("\n")
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: "KV_WRITE_FAILED", detail: String(err) }, 500);
      }
    }

    // ------------------------------------------------------------------
    // 4. 管理员查询 / 停用 / 启用 / 重置修改窗口: POST /api/admin/code-status
    // ------------------------------------------------------------------
    if (pathname === "/api/admin/code-status" && request.method === "POST") {
      const parsedReq = await readJsonBody(request, 16384);
      if (!parsedReq.ok) {
        return jsonResponse(parsedReq, parsedReq.status);
      }
      const body = parsedReq.body || {};

      let kv;
      try {
        kv = getEdgeKv();
      } catch (err) {
        return jsonResponse({ ok: false, error: "KV_UNAVAILABLE", detail: String(err) }, 500);
      }

      const adminCheck = await checkAdminAuth(request, kv, env, body.adminSecret);
      if (!adminCheck.configured) {
        return jsonResponse({ ok: false, error: "ADMIN_SECRET_NOT_CONFIGURED" }, 503);
      }
      if (!adminCheck.ok) {
        return jsonResponse({ ok: false, error: "UNAUTHORIZED" }, 401);
      }

      const code = normalizeCode(body.code || "");
      if (!code) {
        return jsonResponse({ ok: false, error: "INVALID_CODE" }, 400);
      }
      const action = String(body.action || "inspect").trim().toLowerCase();
      if (!["inspect", "disable", "enable", "reset_window"].includes(action)) {
        return jsonResponse({ ok: false, error: "INVALID_ACTION" }, 400);
      }

      try {
        const key = "code_" + code;
        const rawRec = await kv.get(key, { type: "text" });
        if (!rawRec) {
          return jsonResponse({ ok: false, error: "CODE_NOT_FOUND" }, 404);
        }
        const rec = JSON.parse(rawRec);
        let mutated = false;
        if (action === "disable") {
          rec.disabled = true;
          mutated = true;
        } else if (action === "enable") {
          rec.disabled = false;
          mutated = true;
        } else if (action === "reset_window") {
          rec.firstSealedAt = null;
          rec.editCount = 0;
          mutated = true;
        }
        if (mutated) {
          await kv.put(key, JSON.stringify(rec));
        }
        return jsonResponse({
          ok: true,
          action,
          record: {
            ...rec,
            displayCode: formatDisplayCode(rec.code),
            ...computeCodeStatus(rec)
          }
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: "KV_ERROR", detail: String(err) }, 500);
      }
    }

    return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
  }
};

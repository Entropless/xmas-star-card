/**
 * 阿里云 ESA「函数和 Pages」边缘函数入口 — 星河圣诞夜 3D 贺卡短链服务
 *
 * 部署前务必在阿里云 ESA 控制台 ->「边缘计算和 AI -> KV 存储」创建一个名为：
 *   xmas_gifts
 * 的存储空间（Namespace），如需更换名称，同步修改下方 KV_NAMESPACE 常量即可。
 */

const KV_NAMESPACE = "xmas_gifts";
// 阿里云 ESA EdgeKV 单条 Value 上限为 1.8 MB，这里留安全余量至 1.72 MB
const MAX_VALUE_BYTES = 1720000;
const ID_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz"; // 去除易混淆的 0/o/1/l/i

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      ...extraHeaders
    }
  });
}

function generateShortId(len = 8) {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += ID_ALPHABET[buf[i] % ID_ALPHABET.length];
  }
  return out;
}

function getEdgeKv() {
  if (typeof EdgeKV === "undefined") {
    throw new Error("EDGE_KV_UNAVAILABLE: 请在阿里云 ESA 边缘函数环境运行，并确认已创建 KV 存储空间 " + KV_NAMESPACE);
  }
  return new EdgeKV({ namespace: KV_NAMESPACE });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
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
        ts: Date.now()
      });
    }

    if (pathname === "/api/gift") {
      // 1. 读取收礼人专属贺卡: GET /api/gift?id=xxxxxxxx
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

      // 2. 买家一键封缄贺卡: POST /api/gift
      if (request.method === "POST") {
        let rawBody = "";
        try {
          rawBody = await request.text();
        } catch {
          return jsonResponse({ ok: false, error: "BODY_READ_ERROR" }, 400);
        }

        const byteLen = new TextEncoder().encode(rawBody).length;
        if (!rawBody || byteLen > MAX_VALUE_BYTES) {
          return jsonResponse(
            { ok: false, error: "PAYLOAD_TOO_LARGE", maxBytes: MAX_VALUE_BYTES, actualBytes: byteLen },
            413
          );
        }

        let body;
        try {
          body = JSON.parse(rawBody);
        } catch {
          return jsonResponse({ ok: false, error: "INVALID_JSON" }, 400);
        }

        const payload = body && body.payload ? body.payload : body;
        if (!payload || !Array.isArray(payload.items)) {
          return jsonResponse({ ok: false, error: "MISSING_ITEMS" }, 400);
        }

        const id = generateShortId(8);
        const record = JSON.stringify({
          id,
          v: 13,
          createdAt: Date.now(),
          payload
        });
        const recordBytes = new TextEncoder().encode(record).length;
        if (recordBytes > MAX_VALUE_BYTES) {
          return jsonResponse({ ok: false, error: "RECORD_TOO_LARGE", maxBytes: MAX_VALUE_BYTES }, 413);
        }

        try {
          const kv = getEdgeKv();
          await kv.put("g_" + id, record);
          return jsonResponse({
            ok: true,
            id,
            size: recordBytes,
            storage: "aliyun-esa-edgekv"
          });
        } catch (err) {
          return jsonResponse({ ok: false, error: "KV_WRITE_FAILED", detail: String(err) }, 500);
        }
      }

      return jsonResponse({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
    }

    return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
  }
};

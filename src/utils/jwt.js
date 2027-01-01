const crypto = require("node:crypto");

const base64UrlEncode = (input) =>
    Buffer.from(input)
        .toString("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

const base64UrlDecode = (input) => {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    return Buffer.from(padded, "base64").toString("utf8");
};

const parseExpiresIn = (expiresIn) => {
    if (typeof expiresIn === "number") return expiresIn;
    const match = String(expiresIn || "7d").match(/^(\d+)([smhd])$/);
    if (!match) return 7 * 24 * 60 * 60;
    const value = Number(match[1]);
    const unit = { s: 1, m: 60, h: 3600, d: 86400 }[match[2]];
    return value * unit;
};

/**
 * Sign a standard HS256 JWT using Node's built-in crypto module.
 */
const signToken = (payload, secret, { expiresIn = "7d" } = {}) => {
    if (!secret) throw new Error("JWT_SECRET is not configured.");
    const now = Math.floor(Date.now() / 1000);
    const fullPayload = {
        ...payload,
        iat: now,
        exp: now + parseExpiresIn(expiresIn),
    };

    const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = base64UrlEncode(JSON.stringify(fullPayload));
    const signingInput = `${header}.${body}`;
    const signature = base64UrlEncode(
        crypto.createHmac("sha256", secret).update(signingInput).digest()
    );

    return `${signingInput}.${signature}`;
};

/**
 * Verify an HS256 JWT and return its decoded payload.
 */
const verifyToken = (token, secret) => {
    if (!secret) throw new Error("JWT_SECRET is not configured.");
    const parts = String(token || "").split(".");
    if (parts.length !== 3) throw new Error("Malformed token.");

    const [header, body, signature] = parts;
    const signingInput = `${header}.${body}`;
    const expectedSig = base64UrlEncode(
        crypto.createHmac("sha256", secret).update(signingInput).digest()
    );

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        throw new Error("Invalid token signature.");
    }

    const payload = JSON.parse(base64UrlDecode(body));
    if (payload.exp && Math.floor(Date.now() / 1000) >= payload.exp) {
        throw new Error("Token expired.");
    }

    return payload;
};

module.exports = { signToken, verifyToken };

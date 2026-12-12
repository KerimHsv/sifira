import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, parseSessionToken } from "@/lib/auth";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";
import {
  LIFETIME_PRICE_AZN,
  MONTHLY_PRICE_AZN,
} from "@/lib/subscriptionPlan";

type Provider = "epoint" | "payriff";
type PaidPlan = "monthly" | "lifetime";

function signEpoint(privateKey: string, dataBase64: string): string {
  return crypto
    .createHash("sha1")
    .update(`${privateKey}${dataBase64}${privateKey}`)
    .digest("base64");
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "İcazəsiz sorğu mənbəyi." },
      { status: 403 }
    );
  }

  const rl = checkRateLimit(req, "billing_checkout", 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Çox sayda ödəniş sorğusu. Bir az sonra cəhd edin." },
      { status: 429 }
    );
  }

  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);
  if (!user) {
    return NextResponse.json(
      { error: "Kartla ödəniş etmək üçün əvvəlcə hesabına daxil ol." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      provider?: Provider;
      plan?: PaidPlan;
    };

    const provider: Provider =
      body.provider === "payriff" ? "payriff" : "epoint";
    const plan: PaidPlan = body.plan === "lifetime" ? "lifetime" : "monthly";
    const amount = plan === "lifetime" ? LIFETIME_PRICE_AZN : MONTHLY_PRICE_AZN;
    const description =
      plan === "lifetime"
        ? `Sifira Ömürlük Pro (${user.email})`
        : `Sifira Aylıq Premium (${user.email})`;

    const url = new URL(req.url);
    const origin = url.origin;

    // Encode plan & userId cleanly in orderId for webhook reconciliation
    const safeUid = Buffer.from(user.id).toString("base64url");
    const orderId = `sf_${plan}_${safeUid}_${Date.now()}`;

    if (provider === "epoint") {
      const publicKey = process.env.EPOINT_PUBLIC_KEY?.trim();
      const privateKey = process.env.EPOINT_PRIVATE_KEY?.trim();

      if (!publicKey || !privateKey) {
        return NextResponse.json(
          {
            configured: false,
            error:
              "Epoint ödəniş şlüzü hələ aktivləşdirilməyib (EPOINT_PUBLIC_KEY və EPOINT_PRIVATE_KEY əlavə edilməlidir).",
          },
          { status: 503 }
        );
      }

      const payload = {
        public_key: publicKey,
        amount: amount.toFixed(2),
        currency: "AZN",
        language: "az",
        order_id: orderId,
        description,
        success_redirect_url: `${origin}/app?payment=success&provider=epoint`,
        error_redirect_url: `${origin}/app?payment=error&provider=epoint`,
        result_url: `${origin}/api/billing/webhook/epoint`,
      };

      const data = Buffer.from(JSON.stringify(payload), "utf8").toString(
        "base64"
      );
      const signature = signEpoint(privateKey, data);

      const epRes = await fetch("https://epoint.az/api/1/request", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data, signature }),
      });

      const epData = (await epRes.json()) as {
        status?: string;
        redirect_url?: string;
        message?: string;
      };

      if (!epRes.ok || epData.status !== "success" || !epData.redirect_url) {
        return NextResponse.json(
          {
            error:
              epData.message ||
              "Epoint ödəniş səhifəsi yaradıla bilmədi. Yenidən yoxlayın.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: "epoint",
        orderId,
        paymentUrl: epData.redirect_url,
      });
    }

    // Payriff v2 API
    const merchant = process.env.PAYRIFF_MERCHANT_ID?.trim();
    const secretKey = process.env.PAYRIFF_SECRET_KEY?.trim();

    if (!merchant || !secretKey) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Payriff ödəniş şlüzü hələ aktivləşdirilməyib (PAYRIFF_MERCHANT_ID və PAYRIFF_SECRET_KEY əlavə edilməlidir).",
        },
        { status: 503 }
      );
    }

    const prRes = await fetch("https://api.payriff.com/api/v2/createOrder", {
      method: "POST",
      headers: {
        Authorization: secretKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        merchant,
        body: {
          amount: Number(amount.toFixed(2)),
          currencyType: "AZN",
          description: `${description} [${orderId}]`,
          approveURL: `${origin}/app?payment=success&provider=payriff`,
          cancelURL: `${origin}/app?payment=cancelled&provider=payriff`,
          declineURL: `${origin}/app?payment=error&provider=payriff`,
          callbackUrl: `${origin}/api/billing/webhook/payriff`,
          language: "AZ",
        },
      }),
    });

    const prData = (await prRes.json()) as {
      code?: string;
      message?: string;
      payload?: { orderId?: string; paymentUrl?: string };
    };

    if (!prRes.ok || prData.code !== "00000" || !prData.payload?.paymentUrl) {
      return NextResponse.json(
        {
          error:
            prData.message ||
            "Payriff ödəniş səhifəsi yaradıla bilmədi. Yenidən yoxlayın.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      provider: "payriff",
      orderId: prData.payload.orderId || orderId,
      paymentUrl: prData.payload.paymentUrl,
    });
  } catch (err) {
    console.error("Billing checkout error:", err);
    return NextResponse.json(
      { error: "Ödəniş sorğusu zamanı xəta baş verdi." },
      { status: 500 }
    );
  }
}

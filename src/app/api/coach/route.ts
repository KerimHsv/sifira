import { NextResponse } from "next/server";
import { CoachContext, generateLocalCoachReply } from "@/lib/coach";
import { checkRateLimit, isSameOriginRequest } from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ reply: "İcazəsiz sorğu mənbəyi." }, { status: 403 });
  }
  const rl = checkRateLimit(req, "ai_coach", 30, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { reply: `Çox sayda sual göndərdiniz. ${rl.retryAfterSec} saniyə sonra yenidən yazın.` },
      { status: 429 }
    );
  }
  try {
    const body = await req.json();
    const question = String(body.question || "").trim().slice(0, 500);
    const context: CoachContext = {
      debts: Array.isArray(body.debts) ? body.debts.slice(0, 100) : [],
      transactions: Array.isArray(body.transactions)
        ? body.transactions.slice(0, 500)
        : [],
      subscriptions: Array.isArray(body.subscriptions)
        ? body.subscriptions.slice(0, 100)
        : [],
      roundUpStep: Number(body.roundUpStep) || 5,
      extraMonthly: Number(body.extraMonthly) || 0,
      strategy: body.strategy === "snowball" ? "snowball" : "avalanche",
      tone: body.tone === "roast" ? "roast" : "serious",
    };

    const reply = generateLocalCoachReply(question, context);
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      { reply: "Sorğu emal edilərkən xəta baş verdi. Zəhmət olmasa yenidən yoxlayın." },
      { status: 400 }
    );
  }
}

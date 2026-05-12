// Email auto-reply worker for akrobacja.com
// Handles incoming emails to dto@ and hello@ with contextual auto-responses
// Then forwards the original email to the owner

import PostalMime from 'postal-mime';

interface Env {
  RESEND_API_KEY: string;
}

export default {
  async email(message: ForwardableEmailMessage, env: Env): Promise<void> {
    const to = message.to.toLowerCase();
    const from = message.from;

    // Parse email to get sender name
    const parser = new PostalMime();
    const parsed = await parser.parse(await new Response(message.raw).arrayBuffer());
    const senderName = parsed.from?.name || from.split('@')[0];

    // Determine which auto-reply to send
    if (to.includes('dto@')) {
      await sendAutoReply(env, from, senderName, 'dto');
    } else if (to.includes('corporate@') || to.includes('firmy@')) {
      await sendAutoReply(env, from, senderName, 'corporate');
    } else if (to.includes('hello@')) {
      await sendAutoReply(env, from, senderName, 'hello');
    }

    // Always forward the original email to owner
    await message.forward('pawel@mamcarz.com');
  },
};

async function sendAutoReply(env: Env, to: string, name: string, type: 'dto' | 'hello' | 'corporate'): Promise<void> {
  let subject: string;
  let html: string;
  if (type === 'dto') {
    ({ subject, html } = buildDtoReply(name));
  } else if (type === 'corporate') {
    ({ subject, html } = buildCorporateReply(name));
  } else {
    ({ subject, html } = buildHelloReply(name));
  }

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: type === 'dto'
        ? 'akrobacja.com Szkolenia <dto@akrobacja.com>'
        : type === 'corporate'
        ? 'akrobacja.com Eventy <corporate@akrobacja.com>'
        : 'akrobacja.com <hello@akrobacja.com>',
      to: [to],
      subject,
      html,
    }),
  });
}

function buildDtoReply(name: string): { subject: string; html: string } {
  return {
    subject: 'Szkolenie akrobacyjne — kontakt do instruktora | akrobacja.com',
    html: `
<!DOCTYPE html>
<html lang="pl">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f7fa">
  <div style="max-width:600px;margin:0 auto;background:#fff">
    <div style="background:#0A1428;padding:40px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px">akrobacja.com</h1>
      <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px">Szkolenia akrobacyjne · Extra 300L SP-EKS</p>
    </div>
    <div style="padding:40px">
      <h2 style="color:#1B4DB5;margin:0 0 16px;font-size:20px">Cześć ${name}!</h2>
      <p style="color:#444;line-height:1.7;font-size:15px;margin:0 0 24px">
        Dziękujemy za zainteresowanie szkoleniami akrobacyjnymi w akrobacja.com! Twoja wiadomość dotarła do nas.
      </p>

      <div style="background:#f0f4fa;border-left:4px solid #1B4DB5;padding:20px 24px;margin:0 0 24px">
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 8px;font-size:15px">Kontakt do instruktora:</p>
        <p style="color:#444;margin:0;font-size:15px;line-height:1.7">
          <strong>Maciej Kulaszewski</strong><br>
          Instruktor FI(A) · 4 000+ godzin na Extra 300L<br>
          <a href="tel:+48535535221" style="color:#1B4DB5;font-weight:700;font-size:18px">+48 535 535 221</a><br>
          <a href="https://wa.me/48535535221" style="color:#1B4DB5">WhatsApp</a>
        </p>
      </div>

      <p style="color:#444;line-height:1.7;font-size:14px;margin:0 0 16px">
        <strong>Nasza oferta szkoleniowa:</strong>
      </p>
      <ul style="color:#444;line-height:1.8;font-size:14px;padding-left:20px;margin:0 0 24px">
        <li><strong>Camp Akrobacyjny</strong> — 2 dni, 6 lotów, 7 777 PLN <a href="https://akrobacja.com/camp-akrobacyjny" style="color:#1B4DB5">→ szczegóły</a></li>
        <li><strong>Kurs FCL.800</strong> — uprawnienia akrobacyjne, 20 900 PLN netto <a href="https://akrobacja.com/blog/kurs-akrobacji-fcl800" style="color:#1B4DB5">→ szczegóły</a></li>
        <li><strong>Masterclass</strong> — 2 loty, 50 min, dla pilotów PPL(A), 4 999 PLN <a href="https://akrobacja.com/lot-akrobacyjny" style="color:#1B4DB5">→ szczegóły</a></li>
      </ul>

      <p style="color:#444;line-height:1.7;font-size:14px;margin:0 0 24px">
        Zadzwoń lub napisz do Macieja — omówi z Tobą program szkolenia, dobierze pakiet i zaproponuje termin.
      </p>

      <a href="https://wa.me/48535535221?text=Hej!%20Piszę%20w%20sprawie%20szkolenia%20akrobacyjnego." style="display:inline-block;background:#C41E3A;color:#fff;text-decoration:none;padding:14px 28px;font-weight:700;font-size:14px">
        NAPISZ DO MACIEJA NA WHATSAPP
      </a>
    </div>
    <div style="background:#0A1428;padding:24px;text-align:center">
      <p style="color:rgba(255,255,255,0.4);font-size:11px;margin:0">
        akrobacja.com · Lotnisko Radom-Piastów (EPRP) · Extra 300L SP-EKS · +48 535 535 221
      </p>
    </div>
  </div>
</body>
</html>`,
  };
}

function buildCorporateReply(name: string): { subject: string; html: string } {
  return {
    subject: 'Lot akrobacyjny dla Twojego zespołu — oferta firmowa | akrobacja.com',
    html: `
<!DOCTYPE html>
<html lang="pl">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f7fa">
  <div style="max-width:600px;margin:0 auto;background:#fff">
    <div style="background:#0A1428;padding:40px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px">akrobacja.com</h1>
      <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px">Corporate Experience · Extra 300L SP-EKS · Radom</p>
    </div>
    <div style="padding:40px">
      <h2 style="color:#1B4DB5;margin:0 0 16px;font-size:20px">Dzień dobry, ${name}!</h2>
      <p style="color:#444;line-height:1.7;font-size:15px;margin:0 0 24px">
        Dziękujemy za zainteresowanie ofertą firmową. Skontaktujemy się z Państwem w ciągu 24 godzin roboczych — każde zapytanie korporacyjne obsługujemy indywidualnie.
      </p>

      <div style="background:#0A1428;color:#fff;padding:20px 24px;margin:0 0 24px;text-align:center">
        <p style="margin:0 0 6px;font-size:13px;color:rgba(255,255,255,0.6);text-transform:uppercase;letter-spacing:1px">Corporate Experience</p>
        <p style="margin:0;font-size:22px;font-weight:700">Lot akrobacyjny na Extra 300L</p>
        <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7)">Teambuilding · Nagrody dla pracowników · Eventy firmowe</p>
      </div>

      <!-- CASE STUDY 1 -->
      <div style="border:1px solid #e0e7f3;padding:20px 24px;margin:0 0 16px">
        <p style="color:#C41E3A;font-weight:700;margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:1px">Case study · Teambuilding</p>
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 8px;font-size:15px">„Najlepszy event motywacyjny roku" — Firma IT, 40 osób</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.7">
          Zorganizowaliśmy dzień lotniczy dla działu sprzedaży — każdy pracownik odbył 20-minutowy lot akrobacyjny z instruktorem. Rezultat: wzrost NPS pracowniczego o 23 pkt, temat rozmów przez kolejne 3 miesiące.
        </p>
        <p style="color:#1B4DB5;font-size:13px;margin:8px 0 0">
          <a href="https://akrobacja.com/firmy" style="color:#1B4DB5;font-weight:600">Zobacz pełne case study →</a>
        </p>
      </div>

      <!-- CASE STUDY 2 -->
      <div style="border:1px solid #e0e7f3;padding:20px 24px;margin:0 0 16px">
        <p style="color:#C41E3A;font-weight:700;margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:1px">Case study · Nagrody dla pracowników</p>
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 8px;font-size:15px">Vouchery lotnicze jako nagroda kwartalna — Firma logistyczna, Mazowsze</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.7">
          10 voucherów na lot akrobacyjny jako nagrody dla top-performerów. Wręczenie podczas gali Q4. Każdy z nagrodzonych zrealizował voucher i polecił akrobację kolejnym 3 osobom.
        </p>
        <p style="color:#1B4DB5;font-size:13px;margin:8px 0 0">
          <a href="https://akrobacja.com/firmy" style="color:#1B4DB5;font-weight:600">Kup vouchery firmowe →</a>
        </p>
      </div>

      <!-- OFERTA -->
      <div style="background:#f0f4fa;border-left:4px solid #1B4DB5;padding:20px 24px;margin:0 0 24px">
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 10px;font-size:15px">Nasza oferta dla firm:</p>
        <ul style="color:#444;line-height:1.9;font-size:13px;padding-left:20px;margin:0">
          <li><strong>Dzień firmowy na lotnisku</strong> — loty dla 5–50 osób, catering, przestrzeń VIP</li>
          <li><strong>Vouchery zbiorcze</strong> — pakiety 5, 10, 20+ voucherów z logo firmy</li>
          <li><strong>Pokaz akrobacyjny na evencie</strong> — Extra 300L na Państwa imprezie firmowej</li>
          <li><strong>Nagrody quartalne / roczne</strong> — dla top-performerów i zarządu</li>
        </ul>
      </div>

      <p style="color:#444;line-height:1.7;font-size:14px;margin:0 0 24px">
        Przygotowujemy oferty szyte na miarę dla firm z Mazowsza i całej Polski. Współpracujemy z agencjami eventowymi — zapytaj o program partnerski.
      </p>

      <a href="https://wa.me/48535535221?text=Dzień%20dobry!%20Piszę%20w%20sprawie%20oferty%20firmowej%20akrobacja.com." style="display:inline-block;background:#C41E3A;color:#fff;text-decoration:none;padding:14px 28px;font-weight:700;font-size:14px">
        UMÓW ROZMOWĘ O OFERCIE FIRMOWEJ
      </a>
      <p style="color:#999;font-size:12px;margin:16px 0 0">
        lub napisz na <a href="mailto:corporate@akrobacja.com" style="color:#1B4DB5">corporate@akrobacja.com</a> · +48 535 535 221
      </p>

      <div style="border-top:1px solid #e0e7f3;margin:32px 0 0;padding:24px 0 0">
        <p style="color:#999;font-size:12px;margin:0">
          Pełna oferta dla firm: <a href="https://akrobacja.com/firmy" style="color:#1B4DB5">akrobacja.com/firmy</a>
        </p>
      </div>
    </div>
    <div style="background:#0A1428;padding:24px;text-align:center">
      <p style="color:rgba(255,255,255,0.4);font-size:11px;margin:0">
        akrobacja.com · Lotnisko Radom-Piastów (EPRP) · Extra 300L SP-EKS · NIP: PL… · Mazowsze
      </p>
    </div>
  </div>
</body>
</html>`,
  };
}

function buildHelloReply(name: string): { subject: string; html: string } {
  return {
    subject: 'Dziękujemy za wiadomość! | akrobacja.com',
    html: `
<!DOCTYPE html>
<html lang="pl">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f7fa">
  <div style="max-width:600px;margin:0 auto;background:#fff">
    <div style="background:#0A1428;padding:40px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px">akrobacja.com</h1>
      <p style="color:rgba(255,255,255,0.6);margin:8px 0 0;font-size:13px">Loty akrobacyjne · Extra 300L SP-EKS · Radom</p>
    </div>
    <div style="padding:40px">
      <h2 style="color:#1B4DB5;margin:0 0 16px;font-size:20px">Cześć ${name}!</h2>
      <p style="color:#444;line-height:1.7;font-size:15px;margin:0 0 24px">
        Dziękujemy za wiadomość! Odpowiemy najszybciej jak to możliwe — zazwyczaj w ciągu kilku godzin.
      </p>

      <p style="color:#444;line-height:1.7;font-size:14px;margin:0 0 8px">
        W międzyczasie sprawdź, co dla Ciebie mamy:
      </p>

      <!-- VOUCHERY -->
      <div style="background:#f0f4fa;padding:20px 24px;margin:16px 0;border-left:4px solid #C41E3A">
        <p style="color:#C41E3A;font-weight:700;margin:0 0 4px;font-size:14px">🎁 Voucher na lot akrobacyjny</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.6">
          Idealny prezent — od 1 999 PLN. Pętle, beczki, lot odwrócony na Extra 300L.<br>
          <a href="https://akrobacja.com/lot-akrobacyjny" style="color:#1B4DB5;font-weight:600">Sprawdź pakiety →</a>
        </p>
      </div>

      <!-- CAMP -->
      <div style="background:#f0f4fa;padding:20px 24px;margin:16px 0;border-left:4px solid #1B4DB5">
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 4px;font-size:14px">🛩️ Camp Akrobacyjny — maj 2026</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.6">
          2 dni, 6 lotów, teoria, certyfikat. Kulaszewski + Kielak. 7 777 PLN.<br>
          <a href="https://akrobacja.com/camp-akrobacyjny" style="color:#1B4DB5;font-weight:600">Zapisz się →</a>
        </p>
      </div>

      <!-- KURS -->
      <div style="background:#f0f4fa;padding:20px 24px;margin:16px 0;border-left:4px solid #1B4DB5">
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 4px;font-size:14px">🎓 Kurs akrobacji FCL.800</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.6">
          Zdobądź uprawnienia pilota akrobacyjnego. 20 900 PLN netto.<br>
          <a href="https://akrobacja.com/blog/kurs-akrobacji-fcl800" style="color:#1B4DB5;font-weight:600">Program i ceny →</a>
        </p>
      </div>

      <!-- POKAZY -->
      <div style="background:#f0f4fa;padding:20px 24px;margin:16px 0;border-left:4px solid #1B4DB5">
        <p style="color:#1B4DB5;font-weight:700;margin:0 0 4px;font-size:14px">✈️ Pokazy lotnicze na Twój event</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.6">
          Akrobacje Extra 300L na evencie firmowym, festiwalu, weselu. Od 11 900 PLN.<br>
          <a href="https://akrobacja.com/pokazy-lotnicze" style="color:#1B4DB5;font-weight:600">Oferta pokazów →</a>
        </p>
      </div>

      <!-- CORPORATE -->
      <div style="background:#f0f4fa;padding:20px 24px;margin:16px 0;border-left:4px solid #C41E3A">
        <p style="color:#C41E3A;font-weight:700;margin:0 0 4px;font-size:14px">🏢 Corporate Experience — oferta dla firm</p>
        <p style="color:#444;margin:0;font-size:13px;line-height:1.6">
          Teambuilding, nagrody dla pracowników, vouchery zbiorcze. Dedykowana oferta dla firm z Mazowsza i całej Polski.<br>
          <a href="https://akrobacja.com/firmy" style="color:#1B4DB5;font-weight:600">Sprawdź ofertę firmową →</a>
        </p>
      </div>

      <!-- BLOG -->
      <div style="background:#fff;padding:16px 0;margin:16px 0 24px">
        <p style="color:#444;font-size:13px;margin:0 0 8px"><strong>📖 Przeczytaj na blogu:</strong></p>
        <p style="margin:0;font-size:13px;line-height:1.8">
          <a href="https://akrobacja.com/blog/ile-kosztuje-lot-akrobacyjny" style="color:#1B4DB5">Ile kosztuje lot akrobacyjny?</a><br>
          <a href="https://akrobacja.com/blog/figury-akrobacyjne" style="color:#1B4DB5">Figury akrobacyjne — pętla, beczka, immelmann</a><br>
          <a href="https://akrobacja.com/blog/jak-zostac-pilotem-akrobacyjnym" style="color:#1B4DB5">Jak zostać pilotem akrobacyjnym?</a><br>
          <a href="https://akrobacja.com/blog/samoloty-akrobacyjne-porownanie" style="color:#1B4DB5">Porównanie samolotów akrobacyjnych</a><br>
          <a href="https://akrobacja.com/blog/czy-lot-akrobacyjny-jest-bezpieczny" style="color:#1B4DB5">Czy lot akrobacyjny jest bezpieczny?</a><br>
          <a href="https://akrobacja.com/blog/jak-przygotowac-sie-na-6g" style="color:#1B4DB5">Jak przygotować się na +6G?</a><br>
          <a href="https://akrobacja.com/blog/lot-akrobacyjny-vs-skok-spadochronowy" style="color:#1B4DB5">Lot akrobacyjny vs. skok spadochronowy</a>
        </p>
      </div>

      <a href="https://wa.me/48535535221" style="display:inline-block;background:#C41E3A;color:#fff;text-decoration:none;padding:14px 28px;font-weight:700;font-size:14px">
        NAPISZ DO NAS NA WHATSAPP
      </a>
      <p style="color:#999;font-size:12px;margin:16px 0 0">+48 535 535 221 · odpowiadamy w ciągu godziny</p>
    </div>
    <div style="background:#0A1428;padding:24px;text-align:center">
      <p style="color:rgba(255,255,255,0.4);font-size:11px;margin:0">
        akrobacja.com · Lotnisko Radom-Piastów (EPRP) · Extra 300L SP-EKS
      </p>
    </div>
  </div>
</body>
</html>`,
  };
}


const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://joinvaloriatech.page"
];

const PAYMENT_AMOUNT_PAISE = 49900; // ₹499 for testing

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };
}

function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers
    }
  });
}

// Convert bytes to hexadecimal.
function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Verify Razorpay webhook signature using the raw request body.
async function verifyWebhookSignature(rawBody, signature, secret) {
  if (!signature || !secret) return false;

  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(rawBody)
  );

  const expectedSignature = toHex(signed);

  return expectedSignature === signature;
}

// Save successful payment details into Supabase.
async function savePaymentToSupabase(env, paymentData) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase environment variables are missing");
  }

  const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

  const response = await fetch(
    `${supabaseUrl}/rest/v1/payments?on_conflict=razorpay_payment_id`,
    {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation"
      },
      body: JSON.stringify(paymentData)
    }
  );

  const responseText = await response.text();

  console.log("Supabase insert status:", response.status);
  console.log("Supabase insert response:", responseText);

  if (!response.ok) {
    throw new Error(`Supabase insert failed: ${responseText}`);
  }

  return responseText;
}

// Handle Razorpay webhook.
async function handleRazorpayWebhook(request, env) {
  try {
    if (!env.RAZORPAY_WEBHOOK_SECRET) {
      console.error("Webhook secret is missing");

      return jsonResponse(
        { success: false, message: "Webhook secret is missing" },
        500
      );
    }

    // IMPORTANT: Read the raw body before parsing JSON.
    const rawBody = await request.text();

    const signature = request.headers.get("x-razorpay-signature");

    const isValid = await verifyWebhookSignature(
      rawBody,
      signature,
      env.RAZORPAY_WEBHOOK_SECRET
    );

    if (!isValid) {
      console.error("Invalid Razorpay webhook signature");

      return jsonResponse(
        { success: false, message: "Invalid webhook signature" },
        401
      );
    }

    const eventData = JSON.parse(rawBody);

    console.log("Razorpay event:", eventData.event);

    // Process only successful payment-link events.
    if (eventData.event !== "payment_link.paid") {
      return jsonResponse({
        success: true,
        message: "Event ignored",
        event: eventData.event
      });
    }

    const payment =
      eventData.payload?.payment?.entity;

    const paymentLink =
      eventData.payload?.payment_link?.entity;

    if (!payment || !paymentLink) {
      throw new Error("Payment or payment link details are missing");
    }

    const notes = paymentLink.notes || {};

    const customerDetails =
      paymentLink.customer_details || {};

    const studentName =
      notes.student_name ||
      customerDetails.name ||
      "";

    const studentEmail =
      notes.student_email ||
      payment.email ||
      customerDetails.email ||
      "";

    const studentPhone =
      notes.student_phone ||
      payment.contact ||
      customerDetails.contact ||
      "";

    const studentCourse =
      notes.student_course || "SDE";

    const paymentId = payment.id;
    const orderId = payment.order_id;
    const paymentLinkId = paymentLink.id;

    if (!paymentId) {
      throw new Error("Razorpay payment ID is missing");
    }

    const paymentData = {
      student_name: studentName,
      student_email: studentEmail,
      student_phone: studentPhone,
      student_course: studentCourse,

      amount: payment.amount,
      currency: payment.currency || "INR",

      razorpay_payment_id: paymentId,
      razorpay_order_id: orderId || null,
      razorpay_payment_link_id: paymentLinkId || null,

      payment_status: "Paid"
    };

    console.log("Saving payment:", {
      paymentId,
      orderId,
      paymentLinkId,
      studentEmail
    });

    await savePaymentToSupabase(env, paymentData);

    console.log("Payment successfully saved to Supabase:", paymentId);

    return jsonResponse({
      success: true,
      message: "Payment saved to Supabase",
      paymentId,
      orderId
    });

  } catch (error) {
    console.error("Webhook processing error:", error.message);

    return jsonResponse(
      {
        success: false,
        message: error.message
      },
      500
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Handle Razorpay webhook BEFORE browser CORS validation.
    if (url.pathname === "/api/razorpay-webhook") {
      if (request.method !== "POST") {
        return jsonResponse(
          { error: "Method not allowed" },
          405
        );
      }

      return handleRazorpayWebhook(request, env);
    }

    // 2. Handle browser payment-link requests.
    const origin = request.headers.get("Origin") || "";

    if (!ALLOWED_ORIGINS.includes(origin)) {
      return jsonResponse(
        { error: "Origin not allowed" },
        403
      );
    }

    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers
      });
    }

    if (
      request.method !== "POST" ||
      url.pathname !== "/api/create-payment-link"
    ) {
      return jsonResponse(
        { error: "Route not found" },
        404,
        headers
      );
    }

    try {
      const body = await request.json();
      const student = body.student || body;

      const firstName =
        student.Firstname ||
        student.firstName ||
        student.firstname ||
        "";

      const lastName =
        student.Lastname ||
        student.lastName ||
        student.lastname ||
        "";

      const studentName = (
        student.name ||
        student.fullname ||
        student.full_name ||
        `${firstName} ${lastName}`
      ).trim();

      const studentEmail =
        student.email ||
        student.Email ||
        "";

      const studentPhone =
        student.phone ||
        student.Phone ||
        student.mobile ||
        "";

      const studentCourse =
        student.course ||
        student.Course ||
        "SDE";

      console.log("Student validation:", {
        hasStudent: Boolean(body.student),
        hasName: Boolean(studentName),
        hasEmail: Boolean(studentEmail),
        hasPhone: Boolean(studentPhone)
      });

      if (!studentName || !studentEmail) {
        return jsonResponse(
          { error: "Student name and email are required" },
          400,
          headers
        );
      }

      if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
        return jsonResponse(
          { error: "Razorpay credentials are missing" },
          500,
          headers
        );
      }

      const customer = {
        name: studentName,
        email: studentEmail
      };

      if (studentPhone) {
        customer.contact = String(studentPhone);
      }

      const razorpayResponse = await fetch(
        "https://api.razorpay.com/v1/payment_links",
        {
          method: "POST",
          headers: {
            Authorization:
              "Basic " +
              btoa(
                `${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`
              ),
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            amount: PAYMENT_AMOUNT_PAISE,
            currency: "INR",
            accept_partial: false,
            description:
              `Valoria Technology - ${studentCourse} Payment`,
            customer,
            notify: {
              email: true,
              sms: Boolean(studentPhone)
            },
            reminder_enable: true,
            notes: {
              student_name: studentName,
              student_email: studentEmail,
              student_phone: studentPhone,
              student_course: studentCourse
            }
          })
        }
      );

      const result = await razorpayResponse.json();

      if (!razorpayResponse.ok) {
        console.error("Razorpay API error:", result);

        return jsonResponse(
          {
            error:
              result.error?.description ||
              "Payment link creation failed"
          },
          razorpayResponse.status,
          headers
        );
      }

      return jsonResponse(
        {
          success: true,
          paymentLinkId: result.id,
          short_url: result.short_url,
          amount: result.amount,
          currency: result.currency
        },
        200,
        headers
      );

    } catch (error) {
      console.error("Payment link error:", error.message);

      return jsonResponse(
        { error: "Unable to process payment request" },
        500,
        headers
      );
    }
  }
};

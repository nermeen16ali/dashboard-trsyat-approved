/* Support page (support.html): SAMPLE CONTENT until the system is connected.
   Loads before js/support.js. The backend can print the same object, and replace the functions in "api".

   CHANGE BEFORE LAUNCH: contact.whatsapp, contact.phone, contact.email and hours are placeholders.

     topics     one list for the new request form and the questions
     faqs       [topic, question, answer, link, link text]; order = order on screen, "top" = shown under the search
     requests   newest activity first is sorted by the page
       status   "open"    the team is working on it
                "waiting" the team asked the customer something
                "solved"
       messages from: "me" | "team"; at: minutes before now (only in this sample; the backend sends a date)      */
(function () {
  "use strict";
  const en = document.documentElement.lang === "en";
  const p = (name) => `${name}${en ? "-ltr" : ""}.html`;
  const H = 60, D = 1440;

  const topics = en
    ? { nominated: "Nominated tenders", manage: "Tender organizer", generator: "Smart Proposal Generator", team: "Tender management by the Trsyat team", results: "Tender results", plan: "Plan and payment", account: "Account and sign-in", bug: "Something is not working", other: "Something else" }
    : { nominated: "المناقصات المرشحة", manage: "تنظيم المناقصات", generator: "كاتب العروض الذكي", team: "إدارة مناقصاتك بواسطة فريق ترسيات", results: "نتائج المناقصات", plan: "الباقة والدفع", account: "الحساب والدخول", bug: "عطل في المنصة", other: "موضوع آخر" };

  const faqs = en ? [
    ["nominated", "Why do I not see any nominated tenders?", "Nominations start once you choose at least one main activity in your nomination preferences. If your preferences are complete, add more regions or keywords to widen the results.", p("nominated-tenders"), "Open nominated tenders", "top"],
    ["nominated", "How do I turn email notifications on or off?", "Select “Edit preferences” on the Nominated tenders page, then turn email notifications on or off. They go to your registered email, alongside the notifications on the platform.", p("nominated-tenders"), "Open nominated tenders"],
    ["generator", "Which documents does the Smart Proposal Generator need?", "For a technical proposal, upload the tender document, specifications or drawings. For a financial proposal, upload the bill of quantities or supplier quotes. Each proposal needs at least one document, up to 500 MB per file.", p("smart-proposal-generator"), "Open the Smart Proposal Generator"],
    ["generator", "Why did the Smart Proposal Generator stop replying?", "You may have used your daily limit or your plan’s balance. The daily limit renews at 12:00 AM Saudi Arabia time. To see what is left, select “Usage balance” in the side list.", p("smart-proposal-generator"), "Open the Smart Proposal Generator", "top"],
    ["generator", "Can I change the proposal after it is ready?", "Yes. Write the change you want in the project’s chat, and you get a new version of the file. Earlier versions stay in the same project.", p("user-guide-details") + "?v=edit-proposal", "Watch how"],
    ["team", "When is a request taken from my balance?", "The request is reserved from your balance when you send it, and deducted when the specialized team accepts it.", p("proposals-consultations"), "See your balance"],
    ["team", "Why can I not send a proposal request?", "To send a new request, at least 72 hours must be left before the tender closes. You can send one proposal request and one consultation request a day, whatever your remaining balance.", p("proposals-consultations"), "Open your requests"],
    ["manage", "How do I add a tender from Etimad?", "Copy the tender’s reference number from Etimad, then select “Add tender” on the Tender organizer page and paste it. Check the details and confirm, and the tender appears in the “To review” stage.", p("tenders-management"), "Open the tender organizer"],
    ["results", "How do I see the prices of bidding establishments in past tenders?", "Search for the tender by name or reference number in Tender results, then open its details to see the bidding establishments, their proposal values and the award value when the data is available.", p("tenders-results"), "Search the results"],
    ["plan", "What happens to my current plan if I buy a new one?", "Your new plan starts as soon as the payment is confirmed. What is left of your current plan’s period and balance is cancelled, and its value is not deducted from the new price.", p("upgrade"), "Compare plans"],
    ["plan", "When is my plan activated after a bank transfer?", "We check the transfer within one to two working days, then activate your plan and email you the invoice. Attaching the receipt speeds up the check.", p("upgrade"), "Open subscription and payment", "top"],
    ["plan", "Where do I find my invoices?", "You will find your invoices on the “Subscription and payment” page, under “Billing”. We also send a copy to your registered email after every payment.", p("upgrade"), "Open subscription and payment"],
    ["plan", "How do I move to a lower plan or a shorter period?", "The technical support team makes this change for you. Send a support request, choose the topic “Plan and payment”, and write the plan and duration you want.", "#new:plan", "Send a request"],
    ["account", "How do I change my password?", "Open your profile, then choose to change the password under Security.", p("profile") + "#security", "Open security"],
    ["account", "How do I update my establishment’s details?", "Open your profile and edit the establishment name, commercial registration and activities, then save your changes. We use these details when we prepare your proposals.", p("profile"), "Open your profile"]
  ] : [
    ["nominated", "لماذا لا تظهر لي مناقصات مرشحة؟", "تبدأ الترشيحات بعد اختيار نشاط أساسي واحد على الأقل في تفضيلات الترشيح. إذا كانت تفضيلاتك مكتملة، فأضف مناطق أو كلمات مفتاحية أخرى لتوسيع النتائج.", p("nominated-tenders"), "فتح المناقصات المرشحة", "top"],
    ["nominated", "كيف أفعّل إشعارات البريد الإلكتروني أو أوقفها؟", "اضغط «تعديل التفضيلات» في صفحة المناقصات المرشحة، ثم فعّل إشعارات البريد الإلكتروني أو أوقفها. تصلك على بريدك المسجّل، إلى جانب إشعارات المنصة.", p("nominated-tenders"), "فتح المناقصات المرشحة"],
    ["generator", "ما المستندات التي يحتاجها كاتب العروض الذكي؟", "للعرض الفني ارفع كراسة الشروط أو المواصفات أو المخططات، وللعرض المالي ارفع جدول الكميات أو عروض أسعار الموردين. يلزم مستند واحد على الأقل لكل عرض، وأقصى حجم للملف 500 ميغابايت.", p("smart-proposal-generator"), "فتح كاتب العروض الذكي"],
    ["generator", "لماذا توقف كاتب العروض الذكي عن الرد؟", "قد تكون استخدمت حدك اليومي أو رصيد باقتك. يتجدد الحد اليومي الساعة 12:00 صباحًا بتوقيت السعودية. لمعرفة المتبقي، اضغط «رصيد الاستخدام» في القائمة الجانبية.", p("smart-proposal-generator"), "فتح كاتب العروض الذكي", "top"],
    ["generator", "هل يمكنني تعديل العرض بعد إعداده؟", "نعم. اكتب التعديل الذي تريده في محادثة المشروع، وستستلم إصدارًا جديدًا من الملف. تبقى الإصدارات السابقة في المشروع نفسه.", p("user-guide-details") + "?v=edit-proposal", "مشاهدة الطريقة"],
    ["team", "متى يُخصم الطلب من رصيدي؟", "يُحجز الطلب من رصيدك مؤقتًا عند إرساله، ويُخصم عند قبوله من الفريق المختص.", p("proposals-consultations"), "عرض رصيدك"],
    ["team", "لماذا لا أستطيع إرسال طلب إعداد عرض؟", "لتقديم طلب جديد، يجب أن يكون الوقت المتبقي على إغلاق المناقصة 72 ساعة على الأقل. ويمكنك إرسال طلب إعداد عرض واحد وطلب استشارة واحد يوميًا، بغض النظر عن رصيدك المتبقي.", p("proposals-consultations"), "فتح طلباتك"],
    ["manage", "كيف أضيف مناقصة من منصة اعتماد؟", "انسخ الرقم المرجعي للمناقصة من منصة اعتماد، ثم اضغط «إضافة مناقصة» في صفحة تنظيم المناقصات والصق الرقم. راجع البيانات وأكّدها، وستظهر المناقصة في مرحلة «للاطّلاع».", p("tenders-management"), "فتح تنظيم المناقصات"],
    ["results", "كيف أطّلع على أسعار المنشآت المتقدمة في المناقصات السابقة؟", "ابحث باسم المناقصة أو رقمها المرجعي في نتائج المناقصات، ثم اعرض التفاصيل للاطّلاع على المنشآت المتقدمة وقيم عروضها وقيمة الترسية عند توفّر البيانات.", p("tenders-results"), "البحث في النتائج"],
    ["plan", "ماذا يحدث لباقتي الحالية إذا اشتريت باقة جديدة؟", "تبدأ باقتك الجديدة فور تأكيد الدفع، ويُلغى المتبقي من مدة باقتك الحالية ورصيدها، ولا تُخصم قيمته من السعر الجديد.", p("upgrade"), "مقارنة الباقات"],
    ["plan", "متى تُفعّل باقتي بعد التحويل البنكي؟", "نتحقق من التحويل خلال يوم إلى يومي عمل، ثم نفعّل باقتك ونرسل الفاتورة إلى بريدك. إرفاق الإيصال يسرّع التحقق.", p("upgrade"), "فتح الاشتراك والدفع", "top"],
    ["plan", "أين أجد فواتيري؟", "تجد فواتيرك في صفحة «الاشتراك والدفع» ضمن قسم «الفوترة»، ونرسل نسخة إلى بريدك الإلكتروني المسجّل بعد كل عملية دفع.", p("upgrade"), "فتح الاشتراك والدفع"],
    ["plan", "كيف أنتقل إلى باقة أقل أو مدة أقصر؟", "ينفّذ فريق الدعم الفني هذا التغيير لك. أرسل طلب دعم، واختر موضوع «الباقة والدفع»، واكتب الباقة والمدة التي تريدها.", "#new:plan", "إرسال طلب"],
    ["account", "كيف أغيّر كلمة المرور؟", "افتح ملفك الشخصي، ثم اضغط تغيير كلمة المرور في قسم الأمان.", p("profile") + "#security", "فتح قسم الأمان"],
    ["account", "كيف أحدّث بيانات منشأتي؟", "افتح ملفك الشخصي وعدّل اسم المنشأة وسجلها التجاري وأنشطتها، ثم احفظ التعديلات. نستخدم هذه البيانات في إعداد عروضك.", p("profile"), "فتح الملف الشخصي"]
  ];

  const requests = en ? [
    { id: "1048", topic: "generator", status: "waiting", unread: true, tender: "261239004117", title: "The bill of quantities does not upload", messages: [
      { from: "me", at: D + 3 * H, text: "When I upload the bill of quantities in the tender documents step, the file does not appear in the table. I tried twice.", files: ["BOQ-project.xlsx"] },
      { from: "team", at: D + 2 * H, name: "Sarah", text: "Hello Nermeen, thank you for the file. It opened without a problem on our side, so the cause may be the browser." },
      { from: "team", at: 95, name: "Sarah", text: "Which browser do you use, and does a message appear after the upload? A picture of the page would help us." }] },
    { id: "1051", topic: "plan", status: "open", title: "Add our tax number to the last invoice", messages: [
      { from: "me", at: 5 * H, text: "Please add the establishment’s tax number to the invoice of 17 December, and send it again." },
      { from: "team", at: 4 * H, name: "Khalid", text: "We received your request and passed it to the finance team. The corrected invoice will reach you here and by email." }] },
    { id: "1032", topic: "nominated", status: "solved", title: "Tenders from regions I did not choose", messages: [
      { from: "me", at: 9 * D, text: "I receive tenders from regions that are not in my preferences." },
      { from: "team", at: 9 * D - 2 * H, name: "Sarah", text: "The entity published these tenders for all regions, so they appear in every region’s results. You can hide them with the region filter." },
      { from: "me", at: 8 * D, text: "It is clear now, thank you." }] },
    { id: "1019", topic: "account", status: "solved", rated: "good", title: "The verification code does not arrive", messages: [
      { from: "me", at: 20 * D, text: "I do not receive the verification code when I sign in." },
      { from: "team", at: 20 * D - H, name: "Khalid", text: "The mobile number in your account had one wrong digit. We corrected it after confirming with you by phone. Please try again." }] }
  ] : [
    { id: "1048", topic: "generator", status: "waiting", unread: true, tender: "261239004117", title: "جدول الكميات لا يُرفع في كاتب العروض الذكي", messages: [
      { from: "me", at: D + 3 * H, text: "عند رفع جدول الكميات في خطوة مستندات المناقصة لا يظهر الملف في الجدول. جرّبت مرتين.", files: ["BOQ-project.xlsx"] },
      { from: "team", at: D + 2 * H, name: "سارة", text: "أهلًا بك، شكرًا على إرفاق الملف. فُتح لدينا دون مشكلة، فقد يكون السبب من المتصفح." },
      { from: "team", at: 95, name: "سارة", text: "ما المتصفح المستخدم؟ وهل تظهر رسالة بعد الرفع؟ صورة من الصفحة ستساعدنا." }] },
    { id: "1051", topic: "plan", status: "open", title: "إضافة الرقم الضريبي إلى آخر فاتورة", messages: [
      { from: "me", at: 5 * H, text: "أرجو إضافة الرقم الضريبي للمنشأة إلى فاتورة 17 ديسمبر وإعادة إرسالها." },
      { from: "team", at: 4 * H, name: "خالد", text: "استلمنا طلبك وحوّلناه إلى الفريق المالي. ستصلك الفاتورة المعدّلة هنا وعلى بريدك." }] },
    { id: "1032", topic: "nominated", status: "solved", title: "تصلني مناقصات من مناطق لم أخترها", messages: [
      { from: "me", at: 9 * D, text: "تصلني مناقصات من مناطق غير موجودة في تفضيلاتي." },
      { from: "team", at: 9 * D - 2 * H, name: "سارة", text: "نشرت الجهة هذه المناقصات لجميع المناطق، لذلك تظهر ضمن نتائج كل منطقة. يمكنك إخفاؤها من تصفية المنطقة." },
      { from: "me", at: 8 * D, text: "اتضح الأمر، شكرًا لكم." }] },
    { id: "1019", topic: "account", status: "solved", rated: "good", title: "رمز التحقق لا يصل إلى جوالي", messages: [
      { from: "me", at: 20 * D, text: "لا يصلني رمز التحقق عند تسجيل الدخول." },
      { from: "team", at: 20 * D - H, name: "خالد", text: "كان في رقم الجوال المسجّل خانة غير صحيحة، وصححناها بعد التأكد منك هاتفيًا. يمكنك الدخول الآن." }] }
  ];
  const now = Date.now();
  requests.forEach((r) => r.messages.forEach((m) => (m.at = new Date(now - m.at * 60000))));

  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let last = 1051;
  window.TrsyatSupport = {
    en, topics, requests,
    faqs: faqs.map(([topic, q, a, href, action, top], i) => ({ id: `q${i + 1}`, topic, q, a, href, action, top: Boolean(top) })),
    contact: { whatsapp: "05XXXXXXXX", phone: "9200XXXXX", email: "support@trsyat.sa" },
    // team hours in Saudi time; days: 0 = Sunday
    hours: { days: [0, 1, 2, 3, 4], from: 9, to: 18, holidays: [] }, // holidays: official days off, for example ["2027-02-22"]. The badge shows "outside working hours" on them
    /* Each function returns a promise. Reject it when the server fails: the page keeps the text and offers to try again. */
    api: {
      create: () => wait(900).then(() => ({ id: String(++last) })),  // FormData of #supRequestForm
      reply: () => wait(600),                                         // (request id, FormData of #supportForm)
      status: () => wait(300),                                        // (request id, "open" | "solved")
      rate: () => wait(0)                                             // (request id, "good" | "bad")
    }
  };
})();

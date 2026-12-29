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
    ? { nominated: "Nominated tenders", manage: "Tender organizer", generator: "Smart proposal generator", team: "Tender management by the Trsyat team", results: "Tender results", plan: "Plan and payment", account: "Account and sign-in", bug: "Something is not working", other: "Something else" }
    : { nominated: "المناقصات المرشحة", manage: "تنظيم المناقصات", generator: "كاتب العروض الذكي", team: "إدارة مناقصاتك بواسطة فريق ترسيات", results: "نتائج المناقصات", plan: "الباقة والدفع", account: "الحساب والدخول", bug: "عطل في المنصة", other: "موضوع آخر" };

  const faqs = en ? [
    ["nominated", "Why do I not see any nominated tenders?", "Nominations start once you choose at least one main activity in your nomination preferences. If your preferences are complete, add more regions or keywords to widen the results.", p("nominated-tenders"), "Open nominated tenders", "top"],
    ["nominated", "How do I turn nomination emails on or off?", "On the Nominated tenders page, choose to edit your preferences, then switch email notifications on or off. Emails go to the address registered in your account.", p("nominated-tenders"), "Open nominated tenders"],
    ["generator", "Which documents does the smart proposal generator need?", "For a technical proposal, upload the tender document, specifications or drawings. For a financial proposal, upload the bill of quantities or supplier quotes. Each proposal needs at least one document, up to 500 MB per file.", p("smart-proposal-generator"), "Open the generator"],
    ["generator", "Why did the generator stop replying?", "You have most likely reached your daily limit. It renews at 12:00 AM Saudi Arabia time. Press the usage button in the generator’s side list to see what is left.", p("smart-proposal-generator"), "Open the generator", "top"],
    ["generator", "Can I change the proposal after it is ready?", "Yes. Write the change you want in the project’s chat, and you get a new version of the file. Earlier versions stay in the same project.", p("user-guide-details") + "?v=edit-proposal", "Watch how"],
    ["team", "When is a request taken from my balance?", "It is reserved as soon as you send the request, and counted as used when the operations team accepts it.", p("proposals-consultations"), "See your balance"],
    ["team", "Why can I not send a proposal request?", "At least 72 hours must be left before the tender closes. You can also send one proposal and one consultation a day, whatever is left of your balance for the period.", p("proposals-consultations"), "Open your requests"],
    ["manage", "How do I add a tender from Etimad?", "Copy the tender’s reference number from Etimad, then press the add button on the Tender organizer page and paste it. Check the details and confirm, and the tender appears in the first stage.", p("tenders-management"), "Open the tender organizer"],
    ["results", "How do I find the prices of past bidders?", "Search for the tender by name or reference number in Tender results. Its details show the bidders, their prices and the award value when the entity has published them.", p("tenders-results"), "Search the results"],
    ["plan", "What happens to my current plan if I buy a new one?", "The new plan replaces it as soon as the payment is confirmed. What is left of the old period and balance is cancelled and not carried over, and the old period’s value is not deducted from the price.", p("upgrade"), "Compare plans"],
    ["plan", "When is my plan activated after a bank transfer?", "We check the transfer within one to two working days, then activate your plan and email you the invoice. Attaching the receipt speeds up the check.", p("upgrade"), "Open subscription and payment", "top"],
    ["plan", "Where do I find my invoices?", "On the Subscription and payment page, under Billing. A copy is also sent to your registered email after every payment.", p("upgrade"), "Open subscription and payment"],
    ["plan", "How do I move to a lower plan or a shorter period?", "The support team makes this change for you. Send a support request, choose the topic “Plan and payment”, and write the plan and duration you want.", "#new:plan", "Send a request"],
    ["account", "How do I change my password?", "Open your profile, then choose to change the password under Security.", p("profile") + "#security", "Open security"],
    ["account", "How do I update my company details?", "Open your profile and edit the name, commercial registration and activities, then save. We use these details when we prepare your proposals.", p("profile"), "Open your profile"]
  ] : [
    ["nominated", "لماذا لا تظهر لي مناقصات مرشحة؟", "تبدأ الترشيحات بعد اختيار نشاط أساسي واحد على الأقل في تفضيلات الترشيح. إذا كانت تفضيلاتك مكتملة، فأضف مناطق أو كلمات مفتاحية أكثر لتوسيع النتائج.", p("nominated-tenders"), "فتح المناقصات المرشحة", "top"],
    ["nominated", "كيف أفعّل رسائل الترشيحات أو أوقفها؟", "اضغط تعديل التفضيلات في صفحة المناقصات المرشحة، ثم فعّل إشعارات البريد أو أوقفها. تصل الرسائل إلى البريد المسجّل في حسابك.", p("nominated-tenders"), "فتح المناقصات المرشحة"],
    ["generator", "ما المستندات التي يحتاجها كاتب العروض الذكي؟", "للعرض الفني ارفع كراسة الشروط أو المواصفات أو المخططات، وللعرض المالي ارفع جدول الكميات أو عروض أسعار الموردين. يلزم مستند واحد على الأقل لكل عرض، وأقصى حجم للملف 500 ميغابايت.", p("smart-proposal-generator"), "فتح كاتب العروض الذكي"],
    ["generator", "لماذا توقف كاتب العروض الذكي عن الرد؟", "الأغلب أنك وصلت إلى حدك اليومي، ويتجدد الساعة 12:00 ص بتوقيت السعودية. اضغط زر الاستخدام في القائمة الجانبية للكاتب لتعرف المتبقي.", p("smart-proposal-generator"), "فتح كاتب العروض الذكي", "top"],
    ["generator", "هل يمكنني تعديل العرض بعد إعداده؟", "نعم. اكتب التعديل الذي تريده في محادثة المشروع، وستستلم إصدارًا جديدًا من الملف. تبقى الإصدارات السابقة في المشروع نفسه.", p("user-guide-details") + "?v=edit-proposal", "مشاهدة الطريقة"],
    ["team", "متى يُخصم الطلب من رصيدي؟", "يُحجز من رصيدك فور إرسال الطلب، ويُحتسب مستخدمًا عند قبول فريق التشغيل له.", p("proposals-consultations"), "عرض رصيدك"],
    ["team", "لماذا لا أستطيع إرسال طلب عرض؟", "يجب أن يتبقى 72 ساعة على الأقل قبل إغلاق المنافسة. ويمكنك إرسال عرض واحد واستشارة واحدة يوميًا، مهما كان المتبقي من رصيد الفترة.", p("proposals-consultations"), "فتح طلباتك"],
    ["manage", "كيف أضيف مناقصة من منصة اعتماد؟", "انسخ الرقم المرجعي للمناقصة من منصة اعتماد، ثم اضغط إضافة منافسة في صفحة تنظيم المناقصات والصق الرقم. راجع البيانات وأكّدها، وستظهر المناقصة في مرحلة المعاينة.", p("tenders-management"), "فتح تنظيم المناقصات"],
    ["results", "كيف أعرف أسعار المتقدمين في منافسات سابقة؟", "ابحث باسم المنافسة أو رقمها المرجعي في نتائج المناقصات. تعرض التفاصيل المتقدمين وأسعارهم وقيمة الترسية متى نشرتها الجهة.", p("tenders-results"), "البحث في النتائج"],
    ["plan", "ماذا يحدث لباقتي الحالية إذا اشتريت باقة جديدة؟", "تحل الباقة الجديدة محلها فور تأكيد الدفع. يُلغى المتبقي من المدة والرصيد السابقين ولا يُرحّل، ولا تُخصم قيمة المدة القديمة من السعر.", p("upgrade"), "مقارنة الباقات"],
    ["plan", "متى تُفعّل باقتي بعد التحويل البنكي؟", "نتحقق من التحويل خلال يوم إلى يومي عمل، ثم نفعّل باقتك ونرسل الفاتورة إلى بريدك. إرفاق الإيصال يسرّع التحقق.", p("upgrade"), "فتح الاشتراك والدفع", "top"],
    ["plan", "أين أجد فواتيري؟", "في صفحة الاشتراك والدفع ضمن قسم الفوترة. ونرسل نسخة إلى بريدك المسجّل بعد كل عملية دفع.", p("upgrade"), "فتح الاشتراك والدفع"],
    ["plan", "كيف أنتقل إلى باقة أقل أو مدة أقصر؟", "ينفّذ فريق الدعم هذا التغيير لك. أرسل طلب دعم، واختر موضوع «الباقة والدفع»، واكتب الباقة والمدة التي تريدها.", "#new:plan", "إرسال طلب"],
    ["account", "كيف أغيّر كلمة المرور؟", "افتح ملفك الشخصي، ثم اضغط تغيير كلمة المرور في قسم الأمان.", p("profile") + "#security", "فتح قسم الأمان"],
    ["account", "كيف أحدّث بيانات شركتي؟", "افتح ملفك الشخصي وعدّل الاسم والسجل التجاري والمجالات، ثم احفظ التعديلات. نستخدم هذه البيانات في إعداد عروضك.", p("profile"), "فتح الملف الشخصي"]
  ];

  const requests = en ? [
    { id: "1048", topic: "generator", status: "waiting", unread: true, tender: "261239004117", title: "The bill of quantities does not upload", messages: [
      { from: "me", at: D + 3 * H, text: "When I upload the bill of quantities in the tender documents step, the file does not appear in the table. I tried twice.", files: ["BOQ-project.xlsx"] },
      { from: "team", at: D + 2 * H, name: "Sarah", text: "Hello Nermeen, thank you for the file. It opened without a problem on our side, so the cause may be the browser." },
      { from: "team", at: 95, name: "Sarah", text: "Which browser do you use, and does a message appear after the upload? A picture of the page would help us." }] },
    { id: "1051", topic: "plan", status: "open", title: "Add our tax number to the last invoice", messages: [
      { from: "me", at: 5 * H, text: "Please add the company’s tax number to the invoice of 17 December, and send it again." },
      { from: "team", at: 4 * H, name: "Khalid", text: "We received your request and passed it to the finance team. The corrected invoice will reach you here and by email." }] },
    { id: "1032", topic: "nominated", status: "solved", title: "Tenders from regions I did not choose", messages: [
      { from: "me", at: 9 * D, text: "I receive tenders from regions that are not in my preferences." },
      { from: "team", at: 9 * D - 2 * H, name: "Sarah", text: "The entity published these tenders for all regions, so they appear in every region’s results. You can hide them with the region filter." },
      { from: "me", at: 8 * D, text: "It is clear now, thank you." }] },
    { id: "1019", topic: "account", status: "solved", rated: "good", title: "The verification code does not arrive", messages: [
      { from: "me", at: 20 * D, text: "I do not receive the verification code when I sign in." },
      { from: "team", at: 20 * D - H, name: "Khalid", text: "The mobile number in your account had one wrong digit. We corrected it after confirming with you by phone. Please try again." }] }
  ] : [
    { id: "1048", topic: "generator", status: "waiting", unread: true, tender: "261239004117", title: "جدول الكميات لا يُرفع في الكاتب الذكي", messages: [
      { from: "me", at: D + 3 * H, text: "عند رفع جدول الكميات في خطوة مستندات المناقصة لا يظهر الملف في الجدول. جرّبت مرتين.", files: ["BOQ-project.xlsx"] },
      { from: "team", at: D + 2 * H, name: "سارة", text: "أهلًا بك، شكرًا على إرفاق الملف. فُتح لدينا دون مشكلة، فقد يكون السبب من المتصفح." },
      { from: "team", at: 95, name: "سارة", text: "ما المتصفح المستخدم؟ وهل تظهر رسالة بعد الرفع؟ صورة من الصفحة ستساعدنا." }] },
    { id: "1051", topic: "plan", status: "open", title: "إضافة الرقم الضريبي إلى آخر فاتورة", messages: [
      { from: "me", at: 5 * H, text: "أرجو إضافة الرقم الضريبي للشركة إلى فاتورة 17 ديسمبر وإعادة إرسالها." },
      { from: "team", at: 4 * H, name: "خالد", text: "استلمنا طلبك وحوّلناه إلى الفريق المالي. ستصلك الفاتورة المعدّلة هنا وعلى بريدك." }] },
    { id: "1032", topic: "nominated", status: "solved", title: "تصلني مناقصات من مناطق لم أخترها", messages: [
      { from: "me", at: 9 * D, text: "تصلني مناقصات من مناطق غير موجودة في تفضيلاتي." },
      { from: "team", at: 9 * D - 2 * H, name: "سارة", text: "نشرت الجهة هذه المناقصات لكل المناطق، لذلك تظهر ضمن نتائج كل منطقة. يمكنك إخفاؤها من تصفية المنطقة." },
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
    hours: { days: [0, 1, 2, 3, 4], from: 9, to: 18 },
    /* Each function returns a promise. Reject it when the server fails: the page keeps the text and offers to try again. */
    api: {
      create: () => wait(900).then(() => ({ id: String(++last) })),  // FormData of #supRequestForm
      reply: () => wait(600),                                         // (request id, FormData of #supportForm)
      status: () => wait(300),                                        // (request id, "open" | "solved")
      rate: () => wait(0)                                             // (request id, "good" | "bad")
    }
  };
})();

/* Guide videos: SAMPLE CONTENT until the real videos are ready.
   One list feeds the library page and the video page; order = order on screen.
   The backend can print the same object from the database.
     id        used in the link (user-guide-details.html?v=id) and in the picture name images/guide/<id>.webp
     youtube   the part after "watch?v="
     start     place in "Start here" (1 to 8), only for those videos
     page      the dashboard page that the video explains                                   */
(function () {
  "use strict";
  var en = document.documentElement.lang === "en" || document.documentElement.dir === "ltr", yt = "1RfFNjc-9Yk";
  var sections = en
    ? { home: "Home", nominated: "Nominated tenders", manage: "Tender organizer", requests: "Tender management by the Trsyat team", generator: "Smart Proposal Generator", results: "Tender results", account: "Account and plan" }
    : { home: "الرئيسية", nominated: "المناقصات المرشحة", manage: "تنظيم المناقصات", requests: "إدارة مناقصاتك بواسطة فريق ترسيات", generator: "كاتب العروض الذكي", results: "نتائج المناقصات", account: "الحساب والباقة" };
  var rows = en ? [
    ["tour", "home", 1, "index", "A tour of the Trsyat dashboard", "Get to know the main menu and what each section does.", ["Read the numbers on the home page", "Move between the dashboard sections", "Find your plan and what is left of it"]],
    ["preferences", "nominated", 2, "nominated-tenders", "Set your nomination preferences", "Choose your activities, regions and keywords so new nominated tenders reach you.", ["Choose your main and sub activities", "Add regions and keywords", "Turn on email notifications"]],
    ["add-tender", "manage", 3, "tenders-management", "Add a tender by its reference number", "Search for a tender by number and add it to your follow-up board.", ["Enter the reference number", "Check the tender details", "Confirm to add it to the “To review” stage"]],
    ["create-proposal", "generator", 5, "smart-proposal-generator", "Prepare your proposal with the Smart Proposal Generator", "Enter the project, upload its documents and get your proposal ready.", ["Choose the project type", "Upload the tender document and quantities", "Start preparing the proposal"]],
    ["nominated", "nominated", 0, "nominated-tenders", "Browse and filter nominated tenders", "Reach the tender you want by status, region or activity.", ["Search by name or reference number", "Use the filter", "Open the tender details"]],
    ["stages", "manage", 0, "tenders-management", "Move a tender between stages", "Follow each tender from review to award on one board.", ["Drag the card to its next stage", "Move it from the card on a phone", "Know what each stage means"]],
    ["request", "requests", 6, "proposals-consultations", "Request a proposal or a consultation", "Send your request to the Trsyat team and follow your remaining balance.", ["Choose a proposal or a consultation", "Enter the tender reference number", "Add your notes and send"]],
    ["follow-up", "requests", 0, "proposals-consultations-details", "Follow your request with the team", "Talk to the team, add your files and receive the final ones.", ["Write in the conversation", "Add the team and previous contracts", "Download the final files"]],
    ["edit-proposal", "generator", 0, "smart-proposal-generator", "Edit your proposal through chat", "Ask for any change and get a new version of the file.", ["Write the change you want", "Open the new version beside the chat", "Go back to a past project and its files"]],
    ["results", "results", 4, "tenders-results", "Search tender results", "See past tenders, bidding establishments and proposal values before you apply.", ["Choose the kind of search", "Read the result and its analysis", "Go back to earlier searches"]],
    ["profile", "account", 7, "profile", "Complete your establishment’s details", "Add your establishment’s details to use them in preparing your proposals.", ["Add the logo and registration", "Choose your establishment’s activities", "Change your password"]],
    ["plans", "account", 8, "upgrade", "Choose the right plan", "Compare the plans and see what each one covers.", ["Compare the features", "Choose the duration", "Complete the payment"]]
  ] : [
    ["tour", "home", 1, "index", "جولة في لوحة ترسيات", "تعرّف على القائمة الرئيسية وما يقدمه كل قسم.", ["قراءة الأرقام في الصفحة الرئيسية", "التنقل بين أقسام اللوحة", "معرفة باقتك والمتبقي منها"]],
    ["preferences", "nominated", 2, "nominated-tenders", "حدّد تفضيلات الترشيح", "حدّد أنشطة منشأتك والمناطق والكلمات المفتاحية، لتصلك المناقصات الجديدة أولًا بأول.", ["اختيار النشاط الأساسي والأنشطة الفرعية", "إضافة المناطق والكلمات المفتاحية", "تفعيل إشعارات البريد الإلكتروني"]],
    ["add-tender", "manage", 3, "tenders-management", "أضف مناقصة بالرقم المرجعي", "ابحث عن المناقصة برقمها وأضفها إلى لوحة المتابعة.", ["إدخال الرقم المرجعي", "مراجعة بيانات المناقصة", "تأكيد إضافتها إلى مرحلة الاطّلاع"]],
    ["create-proposal", "generator", 5, "smart-proposal-generator", "أعدّ عرضك باستخدام كاتب العروض الذكي", "أدخل بيانات المشروع وارفع مستنداته ليجهز عرضك.", ["اختيار نوع المشروع", "رفع كراسة الشروط وجدول الكميات", "بدء إعداد العرض"]],
    ["nominated", "nominated", 0, "nominated-tenders", "تصفّح المناقصات المرشحة", "صل إلى المناقصة التي تريدها حسب الحالة أو المنطقة أو النشاط.", ["البحث بالاسم أو الرقم المرجعي", "استخدام التصفية", "فتح تفاصيل المناقصة"]],
    ["stages", "manage", 0, "tenders-management", "انقل المناقصة بين المراحل", "تابع كل مناقصة من الاطّلاع حتى الترسية في لوحة واحدة.", ["سحب البطاقة إلى المرحلة التالية", "نقلها من البطاقة على الجوال", "معرفة معنى كل مرحلة"]],
    ["request", "requests", 6, "proposals-consultations", "أرسل طلب إعداد عرض أو طلب استشارة", "أرسل طلبك إلى فريق ترسيات وتابع رصيدك المتبقي.", ["اختيار إعداد عرض أو استشارة", "إدخال الرقم المرجعي للمناقصة", "إضافة ملاحظاتك وإرسال الطلب"]],
    ["follow-up", "requests", 0, "proposals-consultations-details", "تابع طلبك مع الفريق", "تحدّث مع الفريق وأضف ملفاتك واستلم الملفات النهائية.", ["الكتابة في المحادثة", "إضافة فريق العمل والعقود السابقة", "تحميل الملفات النهائية"]],
    ["edit-proposal", "generator", 0, "smart-proposal-generator", "عدّل عرضك بالمحادثة", "اطلب أي تعديل واستلم إصدارًا جديدًا من الملف.", ["كتابة التعديل المطلوب", "فتح الإصدار الجديد بجانب المحادثة", "الرجوع إلى مشروع سابق وملفاته"]],
    ["results", "results", 4, "tenders-results", "ابحث في نتائج المناقصات", "اطّلع على المناقصات السابقة والمنشآت المتقدمة وقيم عروضها قبل التقديم.", ["اختيار نوع البحث", "قراءة النتيجة وتحليلها", "الرجوع إلى عمليات البحث السابقة"]],
    ["profile", "account", 7, "profile", "أكمل بيانات منشأتك", "أضف بيانات منشأتك لاستخدامها في إعداد عروضك.", ["إضافة الشعار والسجل التجاري", "اختيار أنشطة المنشأة", "تغيير كلمة المرور"]],
    ["plans", "account", 8, "upgrade", "اختر الباقة المناسبة", "قارن بين الباقات واعرف ما تشمله كل باقة.", ["مقارنة المزايا", "اختيار مدة الاشتراك", "إتمام الدفع"]]
  ];
  window.TrsyatGuide = {
    en: en,
    sections: sections,
    videos: rows.map(function (r) {
      return { id: r[0], section: r[1], start: r[2], page: r[3] + (en ? "-ltr" : "") + ".html", title: r[4], text: r[5], points: r[6], youtube: yt, image: "images/guide/" + r[0] + (en ? "-en" : "") + ".webp" };
    })
  };
})();

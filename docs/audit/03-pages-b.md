# Audit: Legacy Pages Batch B — Packages, Payments, Website CMS, Events, Questionnaires, Modals, Footers

Source (read-only): `/home/lazuardidimas/playground/panel_builtech`. DB: MariaDB `db_cpKonstruksi`. Auth gate: `views/pages/controller.php` (allowed levels: it_staff, it_head, superadmin). Common helpers: `encrypt()`/`decrypt()` = base64; `rupiah()`; `dateIndo()`.

## views/pages/package.php
- Purpose: List master packages (Data Master). Page title "Package".
- Data fetch: `getAllPackage()` → `dm_package` (ORDER BY id ASC).
- Table class `packageTable`. Column headers (verbatim): (empty), "Name", "Max AP", "Max Auditor", "Max Storage", "Price".
- Row actions: edit link `package_edit.php?id=<encrypted id>`; no delete.
- Inline JS: `var phpData={message}`; on ready Swal success/error/invalidimages toasts (message from `?message=`).
- DataTables: `.packageTable` init in `assets/js/setting-datatables.js` (insert button → redirect `package_add.php`).
- Footer included: `../layout/footer.php`.

## views/pages/package_add.php
- Purpose: Create package.
- Form: POST `../../library/configuration/crud_package.php?status=add`, multipart.
- Fields: `name` (text, label "Name", required); `ap` (text, "Max AP", onlyDigits, required); `auditor` (text, "Max Auditor", onlyDigits, required); `storage` (text, "Max Storage (Gb)", onlyDigits, required); `price` (text, "Price", value "0,00", formatCurrency, required).
- Button "Submit".

## views/pages/package_edit.php
- Purpose: Edit package.
- Data fetch: `getPackageDetail($id)` (decrypted from `$_GET['id']`) → `dm_package`.
- Form: POST `../../library/configuration/crud_package.php?status=edit&id=<encrypted id>`.
- Fields (same names, prefilled): `name` ("Name"); `ap` ("Max AP"); `auditor` ("Max Auditor"); `storage` ("Max Storage (Gb)"); `price` ("Price", value rupiah).

## views/pages/package_additional.php
- Purpose: List add-on packages. Title "Package Additional".
- Data fetch: `getAllPackageAdditional()` → `dm_packageAdditional`.
- Table class `packageAdditionalTable`. Headers: (empty), "Name", "Duration", "Price".
- Row actions: edit link `package_additional_edit.php`.
- Inline JS: same phpData Swal toast block.

## views/pages/package_additional_add.php
- Purpose: Create add-on.
- Form: POST `crud_package.php?status=addAdditional`.
- Fields: `name` (text "Name" required); `duration` (select "Duration" required: "", "Month", "Year"); `price` (text "Price" value "0,00" formatCurrency required).

## views/pages/package_additional_edit.php
- Purpose: Edit add-on.
- Data fetch: `getPackageAdditionalDetail($id)` → `dm_packageAdditional`.
- Form: POST `crud_package.php?status=editAdditional&id=<encrypted id>`.
- Fields: `name`; `duration` (select Month/Year with selected state); `price` (rupiah, formatCurrency).

## views/pages/dm_certificate.php
- Purpose: List certificates (Data Master). Title "Data Master - Certificate".
- Data fetch: `getAllCertificate()` → `dm_Certificate WHERE status != '2'`.
- Table class `dmCertificateTable`. Header: "Nama Certificate".
- Row: edit opens modal `#edit_certificate<id>`; delete button calls `deleteCertificate(id,file)` (Swal confirm then redirect `crud_certificate.php?status=delete&id=<enc>&file=<file>`).
- Includes `../modal/datamaster/certificate.php` per row.
- DataTables: `.dmCertificateTable` init (insert button → opens `#add_certificate` modal).
- Inline JS: `deleteCertificate()`.

## views/pages/dm_certificate_add.php
- Purpose: Standalone (likely dead/legacy) certificate list with hardcoded dummy row "Certificate Workshop 1" + a button with `fa-eye` (no action). Note: dead placeholder page; real add flow is the modal on `dm_certificate.php`.

## views/pages/payment_history.php
- Purpose: Payment history + ECharts line chart of transactions. Title "Payment History".
- Data fetch: `getAllPayment()` → `payment ORDER BY date_buy DESC`; also stray `$say = getAllPackageAdditional();` (unused/dead).
- KPI blocks: "Success Transaction", "Waiting Transaction", "Expired Transaction" (ids success_trx/waiting_trx/expired_trx, default "Rp. 0").
- Chart container `#main` (echarts).
- Table class `exportTable`. Headers: "Transaction Date", "Nominal", "Method", "Bank", "Status". Status mapping: "0"→"Waiting for Payment", "1"→"Paid", else "Expired".
- Inline JS: `loadPayment()` AJAX GET/POST `library/fetch/fetch.php?status=<encrypted 'statistikAll'>` (returns success/waiting/expired totals + xAxis/yAxisSum/yAxisCount), renders KPIs + ECharts line series "Jumlah Transaksi (Nominal)".

## views/pages/website.php
- Purpose: Website CMS dashboard shell. Title (none in header) body "Website Control Panel" with logo image https://auditra.id/assets/img/logo1.png and link https://auditra.id.
- Includes `menu_website.php` (vertical tabs). Tab "Dashboard" active.
- No data fetch.

## views/pages/website_banner.php
- Purpose: List website banners. Title "Banner".
- Data fetch: `getAllBanner()` → `website_banner ORDER BY created_at DESC`.
- Table id `tableBanner`. Headers: (empty), "Banner Title", "Date Show", "Status". Status badges: "Now Showing" (primary), "Cooming Soon" (warning, typo), "Ended" (danger).
- Row actions: preview opens modal `#preview_banner<id>`; delete calls `deleteBanner()`.
- Includes `../modal/website/add_banner.php` + `preview_banner.php`.
- Inline JS: `Kirim()` (validates required fields then AJAX POST FormData to `crud_banner.php?status=<encrypted 'add'>`); `deleteBanner()` (Swal then AJAX `crud_banner.php?status=<encrypted 'delete'>&id=<id>`).
- DataTables: `#tableBanner` init (insert button opens `#add_banner` modal).

## views/pages/website_clients.php
- Purpose: List client logos. Title "Our Client's".
- Data fetch: direct SQL `SELECT * FROM website_clients ORDER BY id DESC`.
- Table class `clientsTable`. Headers: "#", "Image", "Description".
- Row actions: delete calls `deletePhoto()`.
- Inline JS: `deletePhoto()` → redirect `crud_website.php?kategori=deleteC&id=<id>` (note: param is raw id, not encrypted).
- Includes `../modal/website/add_client.php` (triggered via DataTables insert button opening `#add_client`).
- Hardcoded copy: "*Don't just insert the client's logo here; adjust the image to match the others using the Canva template. Click here" with Canva URL.

## views/pages/website_gallery.php
- Purpose: List gallery images. Title "Gallery".
- Data fetch: direct SQL `SELECT * FROM website_gallery ORDER BY id DESC`.
- Table class `galleryTable`. Headers: "#", "Image", "Description".
- Row actions: delete calls `deletePhoto()` → redirect `crud_website.php?kategori=deleteG&id=<id>`.
- Includes `../modal/website/add_gallery.php`.
- DataTables: `.galleryTable` init (insert opens `#add_gallery`).

## views/pages/website_event.php
- Purpose: List events. Title "Our Event".
- Data fetch: `getAllEvent()` → `event ORDER BY tgl DESC`.
- Table class `eventTable`. Headers: "#", "Title", "Date Event", "Type Event", "Publish", "Status".
- Type mapping: 1→"Trainning" (typo), 2→"Workshop", else "-". Publish badge Yes/No. Status Open/Close based on now vs tgl_tutup+jam_tutup.
- Row actions: preview → `event_preview.php`; participants → `event_participant.php`; edit → `add_event.php`; delete AJAX `crud_event.php?status=delete` POST JSON {id}.
- Includes `../modal/website/add_client.php` (irrelevant leftover).
- DataTables: `.eventTable` init (insert redirects to `add_event.php`).

## views/pages/website_kuisioner.php
- Purpose: List questionnaires. Title "Questionnaire".
- Data fetch: `getAllKuisioner()` → `form_kuisioner LEFT JOIN event`.
- Table class `kuisionerTable`. Headers: "#", "Title", "Title Event", "Date Event", "Status".
- Row actions: view feedback `form_feedback.php`; copy link (Swal "Link berhasil disalin..."); edit `add_kuisioner.php`; (delete commented out — dead).
- Publish toggle switch calls `changeStatus()` AJAX `crud_kuisioner.php?status=<encrypted 'changeStatus'>` POST JSON {id, status}.
- Includes `../modal/website/add_client.php` (irrelevant leftover).
- DataTables: `.kuisionerTable` init (insert redirects to `add_kuisioner.php`).

## views/pages/event_preview.php
- Purpose: Public-facing preview of an event (used inside admin). Shows poster, title, speakers, date/time, description, registration close, prices, and an ECharts chart of revenue/registrations.
- Data fetch: `getEventDetail($id)` → `event` (with price subselect); `getEventSpeaker($id)` → `event_speaker`; `getEventDetailPrice($id)` → `event_detail`.
- KPIs: "Revenue (Est.)", "Revenue (Today)", "Registered KAP (Est.)", "Participant (Est.)" (ids revenueEst/revenueToday/regisKAP/regisUser).
- Chart container `#main` (echarts line "Jumlah Transaksi").
- AJAX `fetch.php?status=<encrypted 'statistik'>` POST JSON {id_event: encrypted id}.

## views/pages/event_participant.php
- Purpose: List participants of an event.
- Data fetch: `getEventPeserta($id)` → `event_registrasi WHERE id_event AND status='1'`; `getEventHead($id)` → `event`.
- Table class `participantTable`. Headers: "No", "Fullname", "Email", "No Whatsapp", "KAP Name", "Link Zoom", "Kategori" (last derived: "Pengguna Auditra" if id_user else "Umum").
- Inline JS: builds `url` based on event type: public→`import.php?status=<encrypted 'zoom'>&id=...`; private→`import.php?status=<encrypted 'participant'>&id=...`; else '' (dead branch). Used by participantTable DataTables import button (Excel .xlsx/.xls upload) — POSTs to `url`, updates `event_registrasi.zoom_link` (zoom) or inserts registrasi/payment (participant).

## views/pages/add_event.php
- Purpose: Create/edit event (form). Title dynamic "Create New Event"/"Edit Event".
- Data fetch (edit): `getEventHead($id)`, `getEventBody($id)`, `getEventSpeaker($id)`; `getAllCertificate()` for certificate dropdown.
- Form: POST to `crud_event.php?status=add` or `?status=edit&id=<enc>` (multipart).
- Form fields:
  - Event info: `category_event` (select "Category Event": 0 disabled "Select", 1 "Training", 2 "Workshop"); `type` (select "Type Event": "public"/"private", onchange changeType); `title` (text "Title"); `tgl` (date "Date Event"); `jam_mulai` (time "Start"); `jam_selesai` (time "End"); `tgl_mulai` (date "Registration Date Open"); `tgl_tutup` (date "Registration Date Closed"); `jam_tutup` (time "Registration Time Closed"); `file` (file "Image (Poster)"); `thumbnail` (file "Image (Thumbnail)"); `zoom_link` (text "Zoom link").
  - Speakers table (dynamic rows): hidden `ids`; per row `id_pemateri[]` (hidden), `pemateri[]` (text). Add row button `#addrow_Pemateri`.
  - Price/participants table (dynamic rows): hidden `idp`; per row `id_detail[]` (hidden), `description[]` (select: "Pengguna Auditra"/"Umum"), `nominal[]` (text, formatCurrency).
  - `desc` (summernote textarea "Content").
  - Certificate: `certificate` (select "Certificate" from dm_Certificate, required, with data-file for preview); `tgl_sertifikat` (date "Date Certificate Release"); `location` (text "Location"); `desc_certificate` (textarea "Description Certificate").
  - Event control: `publish` (select "Publish": "1" Yes / "0" No).
- Inline JS: `changeType()` (toggles required on registration + speaker/price fields based on type === "open" — note: type values are "public"/"private", so this branch never matches → bug/dead); `Kirim()` validates then submits; dynamic delete rows track removed detail ids into `#idp`; `showCertificatePreview()` opens `#certificateModal`.
- Includes `../modal/datamaster/certificate_preview.php`.

## views/pages/add_kuisioner.php
- Purpose: Create/edit questionnaire (form builder). Title dynamic.
- Data fetch: `getAllEvent()` for event dropdown; if editing, loads `form_kuisioner`/`form_sections`/`form_questions`/`form_options` via direct SQL.
- Form: action="" (submitted via JS AJAX).
- Form fields: `title` (textarea "Form Title"); `event` (select "Event").
- Dynamic sections/questions (client-side builder): section name, description; question text, type select (short-answer, long-answer, email, multiple-choice, checkboxes, dropdown, rating, date, time); options (text); rating stars count (1-5).
- Save button `#saveFormBtn` AJAX POST JSON to `crud_kuisioner.php?status=<encrypted 'add'/'edit'>` (edit includes `&id=<encrypted formId>`).
- Note: form inputs inside JS-generated markup have NO `name` attributes — data is serialized manually into JSON. So no traditional form fields besides title/event.

## views/pages/add_kuisioner222.php
- Purpose: Obsolete/dead alternate questionnaire builder (hardcoded 3 empty section cards, no save handler, references undefined `$event_id`). Dead placeholder.

## views/pages/form_feedback.php
- Purpose: Render a questionnaire for respondents (admin preview). Loads form/sections/questions/options via direct SQL.
- Data fetch: direct SQL across `form_kuisioner`, `form_sections`, `form_questions`, `form_options`.
- Form id `questionnaireForm` (no action; submitted via JS).
- Renders inputs named `answers[<question_id>]` (text/email/textarea/radio/checkbox/date/time/select) depending on type; rating radio group.
- Inline JS: BsStepper; `validateAndNext/validateAndSubmit`; AJAX POST JSON `{answers}` to `crud_kuisioner.php?status=<encrypted 'isiForm'>&id=<encrypted formId>`; success advances stepper to thank-you step.
- Note: line 75 references `$data['id']` which is undefined (should be `$id_form`) → bug/dead link.

## views/pages/form_response.php
- Purpose: Tabular view of submitted responses.
- Data fetch: direct SQL (complex GROUP_CONCAT) from `form_responses`/`form_questions`/`form_options`/`form_response_answers`.
- Table class `exportTable`. Headers: "No" + dynamic question texts + optional "Total Rating".
- Nav tabs: Question / Response (active) / Summary.

## views/pages/form_summary.php
- Purpose: Summary dashboard of a questionnaire (respondent count + star ratings for Narasumber 1/2/3 + Summary).
- Data fetch: direct SQL on `form_kuisioner`, `form_responses`, `form_sections`, `form_questions`, `form_response_answers`.
- Hardcoded: rating labels "Narasumber 1/2/3" and question text LIKE '%Narasumber 1/2/3%' matching. Chart none.

## views/pages/menu_website.php
- Purpose: Vertical tab nav for website CMS (Dashboard, Gallery, Clients, Event, Kuisioner). Note: duplicate `id="tabs-4"` on Event and Kuisioner links.

## views/modal/website/add_banner.php
- Modal id `#add_banner`. Title "Insert new banner".
- Form id `formBanner`, action="" (submitted via `Kirim()` AJAX).
- Fields: `baner` (file "Banner / Poster" accept image/* required); `title` (text "Title" required); `start_date` (date required); `end_date` (date required).
- Opened by: DataTables insert button on `#tableBanner` (website_banner.php) via setting-datatables.js.

## views/modal/website/add_client.php
- Modal id `#add_client`. Title "Insert Logo Client".
- Form: POST `crud_website.php?kategori=addClients` multipart.
- Fields: `file` (file "Insert Image" accept image/* required); `description` (textarea "Description" required).
- Opened by: DataTables insert button on `.clientsTable` (website_clients.php), and also included (unused) on website_event.php & website_kuisioner.php.

## views/modal/website/add_gallery.php
- Modal id `#add_gallery`. Title "Insert Gallery".
- Form: POST `crud_website.php?kategori=addGallery` multipart.
- Fields: `file` (file "Insert Image" accept image/* required); `description` (textarea "Description" required).
- Opened by: DataTables insert button on `.galleryTable`.

## views/modal/website/preview_banner.php
- Modal id `#preview_banner<id>` (per banner). Title "Preview". Shows title, date range, image. Close button.

## views/modal/datamaster/certificate.php
- Modals: `#add_certificate` (title "Insert Certificate") and `#edit_certificate<id>` (title "Edit Certificate").
- Add form: POST `crud_certificate.php?status=add` multipart. Fields: `nama` (text "Nama Certificate"); `file` (file "Upload Certificate").
- Edit form: POST `crud_certificate.php?status=edit&id=<enc>` multipart. Fields: `nama` (prefilled); `file` (file); `fileOld` (hidden, prefilled file name). Plus preview image.
- Opened by: DataTables insert button on `.dmCertificateTable` opens `#add_certificate`; row edit button opens `#edit_certificate<id>`.

## views/modal/datamaster/certificate_preview.php
- Modal id `#certificateModal`. Title "Preview Certificate". Shows img `#previewImg` or iframe `#previewPdf`. Used by add_event certificate select.

## views/modal/datamaster/akun.php
- Modals: `#add_dm_akun`, `#edit_dm_akun`, `#import_dm_akun`.
- Forms POST to `library/config/crud_account.php` (NON-EXISTENT path — should be `library/configuration/`) → dead/orphan; `library/config/` does not exist in this codebase. Also references undefined `$id`, `$data`, `$balance`, `getAllCategoryActive()`, `getCategoryAdd/Edit/Import()` (JS, not defined here). Not included by any page in this batch (no include found anywhere) → orphan/dead modal.

## views/modal/datamaster/branch.php
- Modal id `#add_branch`. Title "Tambah Kantor / Cabang". Fields: name (text "Nama Kantor / Cabang"), location (text "Lokasi"), address (textarea "Alamat") — all unnamed (no `name` attrs) → cannot submit. No form action. Dead/orphan (not included anywhere).

## views/modal/datamaster/kategori.php
- Modals: `#add_dm_kategori`, `#edit_dm_kategori`. Forms POST to `library/config/crud_accountCategory.php` (non-existent). Fields: name (text "Nama Kategori" required), code (text "Kode"), sort (select "Sort" required from getAllSort()), type (select "Tipe": Debit/Credit required). Edit adds status select (Aktif/Tidak Aktif). References undefined `$id`/`$data` and undefined `getAllSort()`. Orphan/dead.

## views/modal/datamaster/saldoawal.php
- Modal id `#add_saldoawal`. Title "Tambah Saldo Awal". Form POST `library/config/crud_account.php?status=saldoAwal&id=<id>` (non-existent). Fields: tgl (date "Tanggal" required), noref (text "No. Ref"), desc (text "Deskripsi"), debit (text "Debit", rupiah), credit (text "Kredit", rupiah). Submit calls `saldoAwal()` JS (undefined). Orphan/dead.

## views/modal/datamaster/syaratKetentuan.php
- Modals: `#syaratKetentuan` (title "Syarat dan Ketentuan"), `#RefundPolicy` (title "Refund Policy"), `#FAQ` (title "FAQ"). Static informational text (Indonesian), no forms, footer button "Tutup". Not included by any page in this batch (search found no include) → orphan; likely included by frontend/landing pages (outside scope).
- Verbatim section headings — Syarat dan Ketentuan: "1. Penerimaan Syarat", "2. Penggunaan Layanan", "3. Akun Pengguna", "4. Biaya dan Pembayaran", "5. Kebijakan Privasi", "6. Hak Cipta dan Kepemilikan", "7. Penghentian Layanan", "8. Penyangkalan dan Batasan Tanggung Jawab", "9. Perubahan Syarat dan Ketentuan", "10. Hukum yang Berlaku", "11. Masa Berlaku Layanan", "12. Kontak Kami". Contact email: "admin@link-asean.com".
- Verbatim Refund Policy headings: "1. Permintaan Refund", "2. Alasan yang Diterima untuk Refund", "3. Alasan yang Tidak Diterima", "4. Proses Refund", "5. Hubungi Kami" (email "admin@link-asean.com"; "refund akan diproses dalam waktu 7–14 hari kerja").
- Verbatim FAQ questions: "1. Apa keuntungan berlangganan di Sahabat Baja Indonesia?", "2. Apakah langganan akan diperpanjang otomatis setiap tahun?" (answer "Tidak, saat ini perpanjangan langganan harus dilakukan secara manual setiap tahunnya."), "3. Metode pembayaran apa saja yang tersedia?", "4. Apakah saya bisa meminta pengembalian dana (refund)?", "5. Bagaimana jika saya tidak mencentang \"Syarat & Ketentuan\"?", "6. Siapa yang bisa saya hubungi jika ada kendala?" (email "admin@link-asean.com").
- Note: illegal-close-button bug — the `<button class="close">` in each modal header has no child icon/aria-hidden span (unlike other modals) and no `data-dismiss` text; also `id="termsModalLabel"` is duplicated across all three modals.

## views/modal/import/jurnalEntry.php
- Modal id `#import_JurnalEntry`. Title "Import Jurnal Entry". Form POST `library/config/import.php?status=jurnalEntry` (path wrong; should be `library/configuration/import.php` which has no `jurnalEntry` status → dead). Field: file (file upload .csv/.xls/.xlsx). Orphan/dead (not included anywhere).

## views/modal/add_announcement.php
- Modal id `#add_announcement`. Title "Add Announcement".
- Form: POST `crud_anouncement.php?status=<encrypted 'add'>`.
- Fields: hidden `id_user` (session id); `title` (text "Title Announcement" required); `type` (select "Type": private/public); `content` (summernote textarea "Content").
- Opened by: DataTables insert button on `.announcementTable` (dashboard.php). Also initializes Select2 inside modal on shown.

## views/layout/footer.php (admin console footer)
- Footer copyright "Copyright © 2026 Builtech."
- Script tags (in order): jQuery (jquery.min.js, jquery-3.5.1.js, jquery-3.6.0.min.js, jquery-3.7.0.js); Bootstrap 4 (bootstrap.bundle.min.js); DataTables (jquery.dataTables.min.js, dataTables.bs4.min.js, dataTables.responsive.min.js, responsive.bs4.min.js, dataTables.buttons.min.js, buttons.bs4.min.js, jszip.min.js, pdfmake.min.js, vfs_fonts.js, buttons.html5.min.js, buttons.print.min.js, buttons.colVis.min.js, dataTables.fixedColumns.min.js, fixedColumns.dataTables.js) all `defer`; Select2; Bootstrap4 Duallistbox; moment + InputMask; daterangepicker; bootstrap-datepicker; bootstrap-colorpicker; tempusdominus; bootstrap-switch; bs-stepper; summernote-bs4; dropzone; echarts.min.js (apexchart & chart.js commented out); adminlte.min.js; demo.js; dateTime.js; (moment+inputmask again); fullcalendar/main.js; calendar.js + calendar.min.js; toastr; sweetalert2; bootstrap-datepicker; setting-datatables.js; setting-addrow.js.
- Inline JS: hanyaAngka, generatePassword, generateUsername, summernote init (minHeight 400/maxHeight 600), roundToThousand, convertToRoman, encrypt/decrypt (base64), rupiahjs, formatCurrency/formatCurrency2/formatDecimal, dateIndojs/dateIndojs2, printDiv, Select2 init on .select2 (bootstrap4 theme), selectDate, getCurrentDate, calendar init.
- DataTables init lives in `assets/js/setting-datatables.js` (loaded here): .dataTable, .cleanTable, #tableParticipant, .scrollXTable, .exportTable, .participantTable, .kaplistTable, .dmCertificateTable, #tableBanner, .galleryTable, .clientsTable, .kapuserTable, .packageTable, .packageAdditionalTable, .announcementTable, .eventTable, .kuisionerTable. Charts: ECharts inits on payment_history.php and event_preview.php (not in footer).

## layout/footer.php (public/landing footer)
- Footer with company address block, "Get In Touch" links (phone, WhatsApp, email, Facebook, Instagram), Google Maps iframe (Jalan Manis II No.12...), copyright "Copyright © 2025 Builtech."
- Script tags: jQuery (jquery.min.js, jquery-3.5.1.js, jquery-3.6.0.min.js, jquery-3.7.0.js); bootstrap.bundle.min.js; sweetalert2; adminlte.min.js; demo.js; leaflet.css+leaflet.js (map). Plus inline JS: encrypt/decrypt (base64), rupiahjs, formatCurrency/formatCurrency2/formatDecimal, and a DOMContentLoaded that truncates `.post-content` to 20 words.
- No DataTables init here.

## views/layout/header.php / layout/header.php
- Header (admin console): standard AdminLTE head (CSS/JS assets, DataTables CSS, Select2, etc.).
- Header (public): standard public head. Not detailed further (no forms).

## (a) Form → handler → status → DB tables touched

| Form / page | Handler file | status= (or kategori=) | DB tables touched |
|---|---|---|---|
| package_add.php | library/configuration/crud_package.php | add | dm_package (INSERT) |
| package_edit.php | crud_package.php | edit | dm_package (UPDATE) |
| package_additional_add.php | crud_package.php | addAdditional | dm_packageAdditional (INSERT) |
| package_additional_edit.php | crud_package.php | editAdditional | dm_packageAdditional (UPDATE) |
| dm_certificate modal add | crud_certificate.php | add | dm_Certificate (INSERT, status 0) |
| dm_certificate modal edit | crud_certificate.php | edit | dm_Certificate (UPDATE) |
| dm_certificate delete | crud_certificate.php | delete | dm_Certificate (UPDATE status=2 soft delete) |
| add_banner modal (website_banner.php) | crud_banner.php | <encrypted 'add'> | website_banner (INSERT) |
| website_banner delete | crud_banner.php | <encrypted 'delete'> | website_banner (DELETE) |
| add_client modal (website_clients.php) | crud_website.php | kategori=addClients | website_clients (INSERT) |
| website_clients delete | crud_website.php | kategori=deleteC | website_clients (DELETE) |
| add_gallery modal (website_gallery.php) | crud_website.php | kategori=addGallery | website_gallery (INSERT) |
| website_gallery delete | crud_website.php | kategori=deleteG | website_gallery (DELETE) |
| add_event.php | crud_event.php | add / edit | event, event_speaker, event_detail (INSERT/UPDATE; edit deletes removed detail ids) |
| website_event delete | crud_event.php | delete | event + event_detail + event_speaker (DELETE) |
| add_kuisioner.php (JS) | crud_kuisioner.php | <encrypted 'add'/'edit'> | form_kuisioner, form_sections, form_questions, form_options (INSERT; edit wipes & re-inserts) |
| website_kuisioner publish toggle | crud_kuisioner.php | <encrypted 'changeStatus'> | form_kuisioner, form_sections, form_questions (UPDATE status) |
| form_feedback.php (respondent) | crud_kuisioner.php | <encrypted 'isiForm'> | form_responses, form_response_answers (INSERT) |
| add_announcement modal (dashboard) | crud_anouncement.php | <encrypted 'add'> | anouncement (INSERT) |
| event_participant import (zoom) | import.php | <encrypted 'zoom'> | event_registrasi (UPDATE zoom_link) |
| event_participant import (participant) | import.php | <encrypted 'participant'> | event_registrasi, payment (INSERT) |
| dm_certificate_add.php | none (dead page) | — | — |
| add_kuisioner222.php | none (dead) | — | — |
| akun/kategori/branch/saldoawal/jurnalEntry modals | library/config/* (non-existent) | — | dead |

## (b) Placeholder / TODO / hardcoded-dummy / dead-link / anomaly list
- `dm_certificate_add.php`: hardcoded dummy row "Certificate Workshop 1", eye button with no action; appears to be an abandoned duplicate of `dm_certificate.php`.
- `add_kuisioner222.php`: obsolete builder (3 empty section cards, no save handler, references undefined `$event_id`, `$dataEvent`); dead.
- `views/pages/controller.php` allows `it_staff`/`it_head`/`superadmin` but AGENTS.md roles are `superadmin`/`finance`/`support` — role mismatch (legacy vs target).
- `website_clients.php` / `website_gallery.php` / `website_event.php` / `website_kuisioner.php` include `../modal/website/add_client.php` even where irrelevant (event, kuisioner, gallery) — leftover includes.
- `website_event.php` includes `add_client` modal but opens `#add_client` nowhere on that page.
- `website_kuisioner.php` includes `add_client` modal similarly.
- `add_banner` modal form has `action=""` and is submitted only via JS `Kirim()` (fine), but the modal is opened via DataTables insert button.
- Orphan modals never included by any page: `views/modal/datamaster/akun.php`, `kategori.php`, `branch.php`, `saldoawal.php`, `syaratKetentuan.php`, `views/modal/import/jurnalEntry.php`. They reference `library/config/...` which does not exist (actual dir is `library/configuration/`), and undefined helpers (`getAllSort`, `getAllCategoryActive`, `getCategoryAdd/Edit/Import`, `saldoAwal`, `addAccount`, `editAccount`, `importAccount`) → dead code.
- `branch.php` modal inputs have no `name` attributes → cannot submit even if wired.
- `website_banner.php` status badge typo "Cooming Soon"; `website_event.php` type label typo "Trainning".
- `form_feedback.php` line 75 uses `$data['id']` (undefined; should be `$id_form`) → broken "Question" nav link.
- `add_event.php` `changeType()` checks `type === "open"` but select values are "public"/"private" → branch never matches; dead logic.
- `add_event.php` edit mode requires both file & thumbnail uploads to be present or neither; partial upload silently ignored (no `$columns` update) but old files still unlinked in some branches → potential data loss.
- `event_participant.php` has an `else` branch setting `url = ''` (dead) and calls `getEventHead` only for `type`; if Type not public/private, import button posts to empty URL.
- `payment_history.php` contains stray `$say = getAllPackageAdditional();` (unused) inside foreach.
- `website.php` hardcodes external `https://auditra.id/assets/img/logo1.png` and `https://auditra.id` (brand mismatch vs builtech.id).
- `website_clients.php` hardcodes Canva template URL and instruction copy.
- `add_announcement.php` modal action uses `crud_anouncement.php` (typo filename) — actual file is `crud_anouncement.php` (exists), OK but spelling anomaly.
- `syaratKetentuan.php` modal references `admin@link-asean.com` (wrong brand email) and "Sahabat Baja Indonesia" (wrong brand).
- `views/layout/footer.php` loads jQuery four times and moment/InputMask twice; apexchart & chart.js commented out.
- `layout/footer.php` (public) loads jQuery 3.5.1/3.7.0/3.6.0 and is missing DataTables (no tables on public pages) — fine.
- `website_banner.php` / `website_clients.php` delete uses raw (unencrypted) id in query string while others use encrypted ids — inconsistency.
- `menu_website.php` duplicate `id="tabs-4"` on Event and Kuisioner links.
- `add_kuisioner.php` form has `action=""` (relies entirely on JS); no server-side fallback.
- Dead commented delete button in `website_kuisioner.php`.
- `dm_certificate.php` edit modal uses `id="addForm"` for both add and edit (duplicate id).
- `dm_certificate` status inserted as '0' (inactive) on add; no UI to activate.
- `crud_banner.php` status inserted as '0' for banners; `website_banner.php` considers showing based on dates only, not status column.
- `crud_event.php` status inserted as '0' (not published) on add; publish set on edit only.
- `form_kuisioner` inserted with status '0' (not published); publish via changeStatus.
- `website_clients.php`/`website_gallery.php` direct SQL (no helper functions), unlike other pages.
- Hardcoded brand "PT Sahabat Baja Sejahtera" / "PT SAHABAT BAJA SEJAHTERA" in public header.
- No TODO/FIXME comments found in batch B PHP files (only in vendor pdfmake).
- `views/pages/aside.php` top-nav includes `../../assets/img/Logo.png` and no sidebar; matches AdminLTE top-nav layout.

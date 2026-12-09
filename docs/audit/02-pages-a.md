# 02 — Pages Batch A (UI + Data Inventory)

Read-only audit of `/home/lazuardidimas/playground/panel_builtech/views/pages/` (legacy native PHP + AdminLTE3 top-nav).
Every observation below is taken verbatim from source. Nothing in the legacy tree was modified.

Batch A files: `controller.php`, `aside.php`, `dashboard.php`, `kaplist.php`, `kaplist_edit.php`,
`kaplist_preview.php`, `add_kaplist.php`, `kapuser.php`, `kapuser_preview.php`, `add_kapuser.php`,
`client.php`, `client_table.php`, `product.php`, `account_setting.php`, `ticket.php`, `ticket_preview.php`.

---

## Shared shell (applies to every page in this batch)

### `## views/pages/controller.php`

**Access roles enforced**
- `include '../../mainconfig.php'`, then `session_start()`.
- If `$_SESSION` is non-empty, reads `$_SESSION['id'|'level'|'position'|'status'|'name']`.
- Allowed levels: `it_staff`, `it_head`, `superadmin`. Anything else → `header('location:../pages/dashboard.php?message=permission')` + `exit()`.
  - Note: that relative target resolves back into `views/pages/dashboard.php`, i.e. a permission-denied user is redirected to the page they were already denied — effectively an unrecoverable loop, not a logout.
- No session at all → `header('location:../../index.php?message=login')` (no `exit()` after it — execution continues).
- `$nama = $_SESSION['name']` is the local variable used by the navbar/dashboard greeting. `$_SESSION['image']` and `$_SESSION['username']` are used directly in views.
- `$_SESSION['status']` and `$_SESSION['position']` are populated but never used in this batch.

**Libraries included (all 15, loaded for every page)**
`library/function/data-user.php`, `data-category.php`, `data-client.php`, `data-product.php`, `data-company.php`,
`data-gallery.php`, `data-address.php`, `data-package.php`, `data-announcement.php`, `data-event.php`,
`data-kuisioner.php`, `data-payment.php`, `data-certificate.php`, `data-banner.php`, `data-ticket.php`.

**Helpers from `mainconfig.php`**
`rupiah($n)` → `"Rp. 0,00"` when 0, else `"Rp. " . number_format($n,2,',','.')`;
`dateIndo($tgl)` → `"d Bulan Y"` (Indonesian month names);
`formatRelativeDate($dt)` → `"Today, H:i"` / `"Yesterday, H:i"` / `"d M Y, H:i"`;
`convertTime($ts)` → "Just now" / "N minutes ago" / "N hours ago" / "Yesterday" / "N days ago" / "N weeks ago" / "N months ago" / "N years ago";
`encrypt($x)` = `base64_encode`, `decrypt($x)` = `base64_decode` (NOT encryption — reversible, trivially forgeable IDs);
`processInput($x)` strips everything except digits/`,` and casts to float;
`isSQLInjection($input)` regex block-list on `SELECT|UNION|INSERT|UPDATE|DELETE|DROP|WHERE|OR|AND|--|#|/*|*/|;`.

**DB tables read/written by the controller itself:** none (session only).

---

### `## views/pages/aside.php`

This is the layout wrapper: `include 'controller.php'; include '../layout/header.php';` then opens
`<body class="hold-transition layout-top-nav layout-navbar-fixed" style="background-color: #f7f7f7;">`.

**Brand / navbar**
- Two brand anchors (`.desktop-mode` and `.mobile-mode`) both `href="index.php"` with
  `<img src="../../assets/img/Logo.png" alt="Company Logo" class="brand-image">`.
  - Note: `index.php` does not exist in `views/pages/` → dead brand link.
- Toggler button `aria-label="Toggle navigation"`, target `#navbarCollapse`.

**Left nav items (label → href), verbatim**

| Label | href | active when `$page ==` |
|---|---|---|
| Dashboard | `dashboard.php` | *(never set active)* |
| Data Master ▾ | `#` | `"datamaster"` |
| ↳ Company List | `kaplist.php` | — |
| ↳ Certificate | `dm_certificate.php` | — |
| — divider — | | |
| ↳ Package | `package.php` | — |
| ↳ Package Additional | `package_additional.php` | — |
| Ticket | `ticket.php` | `"ticket"` |
| Payment | `payment_history.php` | `"payment"` |
| Website ▾ | `#` | `"website"` |
| ↳ Banner | `website_banner.php` | — |
| ↳ Clients | `website_clients.php` | — |
| ↳ Event | `website_event.php` | — |
| ↳ Gallery | `website_gallery.php` | — |
| ↳ Questionnaire | `website_kuisioner.php` | — |
| Client | `client.php` | `"client"` |

- Pages that set `$page` to values NOT in this map (`"Company List"`, `"KAP User"`, `"KAP List"`, `"project"`, `"product"`) therefore render with no nav item highlighted.

**Right nav — profile dropdown**
- Trigger: `<i class="far fa-user"></i>`.
- Avatar: `../../assets/img/users/<?= $_SESSION['image'] ?>` with `onerror="this.src='../../assets/img/users/default.png'"`, 64×64 circle.
- Heading: `<?= $nama ?>`.
- `Account Setting` → `account_setting.php?id=<?= urlencode(encrypt($id)) ?>` (icon `fa-solid fa-user`).
- `Sign Out` → `../../library/session/logout.php` (icon `fa-solid fa-arrow-right-from-bracket`).

**Layout shell assets (header.php + footer.php)**
- `<title>Control Panel - Builtech </title>` (trailing space is literal).
- jQuery loaded **five** times with different versions (`jquery-3.5.1.js`, `jquery-3.7.0.js`, `jquery-3.6.3.min.js`, `plugins/jquery/jquery.min.js`, `jquery-3.6.0.min.js`) — duplicate/conflicting loads, an anomaly to resolve in the rebuild.
- DataTables + Buttons (csv/excel/pdf/print/colVis/fixedColumns), Select2, summernote, daterangepicker, datepicker, fullCalendar, toastr, SweetAlert2, Leaflet css, adminlte.min.css, style.css.
- `assets/js/setting-datatables.js` and `assets/js/setting-addrow.js` are always loaded.
- Footer: `<strong>Copyright &copy; 2026 <a href="">Builtech</a>.</strong> All rights reserved.` (empty `href=""`).

**Global JS helpers defined in footer.php**
`hanyaAngka(evt)` (allows digits plus `,` `-` `.`), `generatePassword(length=8)` (charset `a-zA-Z0-9_`),
`generateUsername(length=8)` (charset `a-z0-9_`), `roundToThousand`, `convertToRoman`,
`encrypt(x)=btoa(x)`, `decrypt(x)=atob(x)`, `updateRowNumbers(tabel)`, `rupiahjs(number)`,
`formatCurrency(input)` → prefixed `"Rp. "`, `formatCurrency2`, `formatDecimal` (divides by 100 — legacy cents convention),
`dateIndojs`, `dateIndojs2`, `printDiv(divName)`, `selectDate(date)`, `getCurrentDate()` (`MM/DD/YYYY`).
- `.summernote` initialised with `{minHeight:400, maxHeight:600, enter:'br', focus:true}`.
- `.select2` initialised with `{theme:'bootstrap4', width:'100%'}`.
- `.calendarDashboard` initialised: `{weekDayLength:1, date:getCurrentDate(), onClickDate:selectDate, showYearDropdown:true, startOnMonday:false}`.

---

## `## views/pages/dashboard.php`

**Page variable:** `$page = "dashboard";`

**Access roles:** inherits controller → `it_staff`, `it_head`, `superadmin` only.

**Data fetch calls**
| Call | Query source |
|---|---|
| `getAllAnnoucement()` | `SELECT a.*, b.name FROM anouncement a LEFT JOIN users b ON a.id_user=b.id ORDER BY a.created_at DESC` |
| `getAllEvent()` | `SELECT a.* FROM event a ORDER BY a.tgl DESC` — **fetched but never used in the markup** |
| `getCompanyCOUNT()` | `SELECT COUNT(id) AS total_company FROM dm_Company WHERE status='1'` |
| `get_CountUser()` | `SELECT COUNT(id) AS total_user FROM users WHERE status!='3' AND AdminIT IS NULL` |

**Rendered structure**
- Page header `.pagetitle`: `<h1>Welcome Back, <?= $nama ?></h1>` plus `<span id="datetime"></span>` (populated by external `dateTime.js`).

**Stat boxes (`.small-box`) — 3 across `col-lg-4`**
| Class | Icon | Value | Label |
|---|---|---|---|
| `bg-info` | `fa-solid fa-building` | `$dataListCompany['total_company']` | `Total Company` |
| `bg-primary` | `fa-solid fa-user` | `$dataUser['total_user']` | `Total User` |
| `bg-warning` | `fa-solid fa-calendar-days` | **hardcoded `4`** | `Total Event` |

- **Anomaly:** "Total Event" is a hard-coded `4` even though `getAllEvent()` is already queried. Must be `count(getAllEvent())` in the rebuild.

**Card "Announcement" (`col-lg-8`)**
Table `class="table announcementTable"`, columns verbatim:
| # | Header |
|---|---|
| 1 | *(empty `<th></th>`)* |
| 2 | `Title` |
| 3 | `Type` |
| 4 | `Created By` |

Row cells:
1. Delete button `btn btn-danger btn-sm` with `<i class="fas fa-trash"></i>`, link
   `../../library/configuration/crud_anouncement.php?status=<?= urlencode(encrypt('delete')) ?>&id=<?= urlencode(encrypt($announcement['id'])) ?>`
   — **no confirmation dialog**, deletes on click.
2. `$announcement['title']`
3. `<?= $announcement['type'] === "private" ? "Private" : "Public" ?>` → **status mapping: `private`→`Private`, any other value→`Public`**.
4. `$announcement['name']` (author).

No empty-state markup — an empty table renders bare.

**Card "Calendar" (`col-xl-4`)**
- `<h3 class="card-title"><i class="far fa-calendar-alt"></i> Calendar</h3>`
- Body: `<div class="calendarDashboard" style="width: 100%"></div>` (jQuery calendar plugin from footer).

**Modal included:** `../modal/add_announcement.php`

Modal contents (verbatim):
- Title: `Add Announcement`
- Form action: `../../library/configuration/crud_anouncement.php?status=<?= urlencode(encrypt('add')) ?>`, method `post`.

| Input name | Type | Label |
|---|---|---|
| `id_user` | hidden, value `$_SESSION['id']` | — |
| `title` | text, `required` | `Title Announcement` |
| `type` | select (`.select2`) | `Type` — options `Choose` (""), `Private` (`private`), `Public` (`public`) |
| `content` | textarea `.summernote`, `min-height:300px` | `Content` |

- Footer button: `Publish` (submit, `btn btn-primary btn-sm w-25`).

**DataTables config for `.announcementTable`** (`setting-datatables.js`)
- `scrollX:true`, `fixedColumns:{leftColumns:1}`, dom
  `"<'row'<'col-sm-6'l><'col-sm-6'Bf>><'row'<'col-sm-12'tr>><'row mt-2'<'col-sm-5'i><'col-sm-7'p>>"`.
- Buttons: export collection (icon `fa-solid fa-file-export`, tooltip `Export`) with `csv`, `excel`, `pdf`; insert button (icon `fas fa-plus`, tooltip **`Insert New Product`** — wrong tooltip for this table) which opens `$("#add_announcement").modal("show")`.

**Inline JS**
- `const expSubs = "<?= !empty($data4['exp_subs']) ? $data4['exp_subs'] : null ?>"` — `$data4` **is never defined on this page** (dead/undefined-variable block). If it were truthy, a SweetAlert `Subscription Expiring Soon!` with html ``Your subscription will expire in <b>${dayDiff} day(s)</b>.<br>Please make a payment to avoid service interruption.``, confirm `Pay Now` (`#007bff`) → `window.location.href = 'payment.php'` (**`payment.php` does not exist** → broken), cancel `Maybe Later`.
- `$('#add_announcement').on('shown.bs.modal', …)` re-initialises `.select2` with `dropdownParent: $('#add_announcement')`.

**Dead / broken UI**
- `Total Event` hard-coded `4`; `$data4` undefined; `payment.php` missing; brand `index.php` missing; "Insert New Product" tooltip mislabelled.

**DB tables:** `anouncement` (R/W via modal), `users` (R), `dm_Company` (R), `event` (R).

---

## `## views/pages/kaplist.php`

**Page variable:** `$page = "datamaster";` (highlights "Data Master" nav).

**Access roles:** controller default (it_staff / it_head / superadmin).

**Data fetch:** `$say = get_AllCompany();`
```
SELECT a.*, b.name AS packageName, b.max_ap, b.max_auditor, b.max_storage,
  (SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=1) AS addAuditor,
  (SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=2) AS addStorage,
  (SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=3) AS addSubtantive,
  (SELECT SUM(qty) FROM dm_CompanyDetail WHERE id_company=a.id AND id_additional=4) AS addSupport
FROM dm_Company a LEFT JOIN dm_package b ON a.package=b.id ORDER BY a.company_name ASC
```
- Add-on ID convention baked into SQL: `1`=Auditor, `2`=Storage, `3`=Substantive, `4`=Support.

**Rendered structure**
- `<h1>Company List</h1>`
- Single card → `.table-responsive` → `table class="table kaplistTable"`.

**Table headers verbatim**
| # | Header |
|---|---|
| 1 | *(empty)* |
| 2 | `Company Name` |
| 3 | `Package` |
| 4 | `Max AP` |
| 5 | `Max Auditor` |
| 6 | `Max Storage (Gb)` |

Row cells:
1. Two actions — `kaplist_preview.php?id=<?= urlencode(encrypt($data['id'])) ?>` (`btn-warning`, eye icon)
   and `kaplist_edit.php?id=<?= urlencode(encrypt($data['id'])) ?>` (`btn-primary`, edit icon).
2. `$data['company_name'] ?? "-"`
3. `$data['packageName'] ?? "-"`
4. `$data['max_ap'] ?? "0"`
5. `($data['max_auditor'] ?? 0) + ($data['addAuditor'] ?? 0)`
6. `($data['max_storage'] ?? 0) + (($data['addStorage'] ?? 0) * 10)`

**No delete / suspend / status control anywhere on this page** — the list is read-only + edit. (Legacy has no tenant suspend UI at all.)

**DataTables config (`.kaplistTable`)**
- `scrollX:true`, `fixedColumns:{leftColumns:1}`, same dom template.
- Export collection → `csv`, `excel`, `pdf` (`title="Export"`).
- Insert button → `url:"add_kaplist.php"`, `window.location.href = config.url`, tooltip `Insert New Product`.

**Inline JS**
- `var phpData = { message: <?= json_encode($message) ?> }` where `$message = $_GET['message'] ?? ""`.
- `generatePassword()` is defined here and `$('#newPassword').val(newPassword)` runs on document ready — **`#newPassword` does not exist on this page** (copy-paste dead code).
- Message branches: `success` → nothing, `error` → nothing, `invalidimages` → SweetAlert `Error!` / `Invalid Logo` (1 s, no confirm).

**Hard-coded / questionable values**
- `* 10` multiplier on added storage (an add-on unit of 10 GB is hard-coded in the view rather than returned by the API/DB).
- `Max AP` uses raw `max_ap` (0 renders as literal `0`, not "Unlimited" — inconsistent with `kaplist_edit`/`add_kaplist` which print `Unlimited`).

**DB tables:** `dm_Company` (R), `dm_package` (R), `dm_CompanyDetail` (R).

---

## `## views/pages/kaplist_edit.php`

**Page variable:** `$page = "datamaster";`

**Access roles:** controller default.

**Data fetch calls**
| Call | Purpose |
|---|---|
| `getCompanyHead($id)` | `SELECT a.* FROM dm_Company a WHERE a.id='$id'` |
| `getAllPackage()` | `SELECT a.* FROM dm_package a ORDER BY a.id ASC` |
| `getAllPackageAdditional()` | `SELECT a.* FROM dm_packageAdditional a ORDER BY a.id ASC` |
| `getCompanyBody($id)` | `SELECT a.*, b.name, b.duration, b.price FROM dm_CompanyDetail a LEFT JOIN dm_packageAdditional b ON a.id_additional=b.id WHERE a.id_company='$id'` → array |

`$id = decrypt($_GET['id'])` — raw base64 decode, no validation (IDOR-friendly).

**Rendered structure**
- `<h1>Company List</h1>` (same heading as the list page, no breadcrumb/back link).
- `<form action="../../library/configuration/crud_kap.php?status=edit&id=<?= urlencode(encrypt($id)) ?>" method="POST" enctype="multipart/form-data">`
- Card body → single-column "Company Name" block, then a 4-column row, then the add-on table, then "Insert new row", card footer with Submit.

**Form fields verbatim**
| Input name | Type | Label | Notes |
|---|---|---|---|
| `ids` | hidden (`#ids`) | — | comma-joined detail IDs queued for deletion |
| `company_name` | text, required | `Company Name` | value = `$data['company_name']` |
| `package` | select `.custom-select .select2` (`#package`), required | `Package` | first option `Choose` (value ""), options from `getAllPackage()`; pre-selected when `$pkg['id'] == $data['package']` |
| `max_ap` | text readonly (`#max_ap`) | `Max AP` | filled by AJAX |
| `max_auditor` | text readonly (`#max_auditor`) | `Max Auditor` | filled by AJAX |
| `max_storage` | text readonly (`#max_storage`) | `Max Storage (Gb)` | filled by AJAX |

**Add-on table (`#tableAddAdditional`) — columns verbatim:** `Additional` | `Qty` | `Action`

Existing-row markup (per `getCompanyBody` row):
- hidden `id_detail[]` = `$row['id']`
- select `additional[]` (`.select2`), option `Select One`, options from `getAllPackageAdditional()`, pre-selected where `$add['id'] === $row['id_additional']`
- input `qty[]` (`.input`) value `$row['qty']`, `onkeypress="return hanyaAngka(event)"`
- delete button `btn btn-danger btn-sm delRow` — **`disabled`** on every pre-existing row.

Empty-row markup (when no details):
- empty hidden `id_detail[]`, select `additional[]` with `Select One`, `qty[]` = `0`, delete button **`disabled`**.

- `<tfoot>`: `<th class="text-right"><strong>Total Qty</strong></th>` + `<th class="text-right"><strong id="totalAll"><?= $totalAll ?? "0" ?></strong></th>` + empty th.
  - `$totalAll` is only initialised inside the `if (!empty($getBody))` branch — undefined otherwise (suppressed to "0" by `??`).
- Button `Insert new row` — `btn btn-secondary btn-sm w-100`, id `addRowAdditional` (row-add handled by `setting-addrow.js`).
- Card footer Submit: `btn btn-primary btn-sm px-4`, label `Submit`.

**Inline JS**
- `phpData.arrayAdditional` = JSON of all add-ons; builds `phpData.options` string of `<option value="id">name</option>`.
- `change` on `#package` → `$.ajax` `POST ../../library/fetch/fetch.php?status=<encrypt('getPackageDetail')>` with `{package: encrypt(package)}`, `dataType:'json'`; on success
  `max_ap === "0" ? "Unlimited" : response.max_ap` → `#max_ap`; `response.max_auditor` → `#max_auditor`; `response.max_storage` → `#max_storage`.
- Document-ready: same AJAX re-fired for the page's current package (`<?= json_encode($data['package']) ?>`) to backfill the readonly fields.
- `input` on `#tableAddAdditional .input` → sums `qty[]` (sanitising with `replace(/[^\d,-]/g,'')`), writes `#totalAll`.
- `click` on `.delRow` → pushes `id_detail[]` value into `ids[]`, removes the row, recalculates total.
- `$('form').submit(...)` → `$('#ids').val(ids.join(','))`.

**Anomalies / dead UI**
- Delete buttons on **existing** add-on rows are `disabled`, so the `delRow` handler can never fire for persisted rows → add-ons cannot be removed without DB access. Newly inserted rows (via `addRowAdditional`) are deletable because `setting-addrow.js` emits them without `disabled`.
- `max_ap` renders the literal string `Unlimited` into a numeric field.
- `Max Auditor` / `Max Storage` show package base values only — not the company's purchased add-ons, contradicting the list page which sums them.
- No status/suspend control, no delete-company action, no subscription-expiry field despite `crud_kap` writing `updated_at`.
- `$totalAll` scoping is fragile.

**DB tables:** `dm_Company` (R, W via crud), `dm_package` (R), `dm_packageAdditional` (R), `dm_CompanyDetail` (R/W/D via crud).

---

## `## views/pages/kaplist_preview.php`

**Page variable:** `$page = "Company List";` — **not a nav key**, so no menu item is highlighted.

**Access roles:** controller default.

**Data fetch calls**
- `get_Company($id)` → `SELECT a.*, b.name AS packageName, b.max_ap, b.max_auditor, b.max_storage, (addAuditor/addStorage/addSubtantive/addSupport sub-selects) FROM dm_Company a LEFT JOIN dm_package b …  WHERE a.id='$x'`
- `getCompanyBody($id)` → detail rows with add-on `name`, `duration`, `price`.

**Rendered structure — `<h1>Company List</h1>`**
Card body:
- `<dt>Company Name</dt><dd><?= $dataCompany['company_name'] ?></dd>`
- 4-column row of definition pairs:

| Label | Value field |
|---|---|
| `Package` | `packageName` |
| `Max AP` | `max_ap` |
| `Max Auditor` | `max_auditor` |
| `Max Storage (Gb)` | `max_storage` |

- **Inconsistency:** preview shows the base `max_auditor`/`max_storage` from `dm_package` only; it never adds `addAuditor`/`addStorage`, so a tenant with purchased add-ons sees different numbers on preview vs. list.
- Conditional add-on table (only `if (!empty($get_DetailCompany))`), columns: `Additional` | `Qty`
  - cells: `(empty($detail['name'])) ? '-' : $detail['name']`, `(empty($detail['qty'])) ? '-' : $detail['qty']`
  - `<tfoot>`: `<strong>Total Qty</strong>` / `<strong id="totalAll"><?= $qtyAll ?></strong>`
  - **No empty-state block** when the company has no add-ons (table simply absent).
- Card footer: `<button type="button" onclick="history.back()" class="btn btn-secondary btn-sm px-4">Back</button>`.
- No edit link, no status, no dates, no subscription info.

**DB tables:** `dm_Company` (R), `dm_package` (R), `dm_CompanyDetail` (R), `dm_packageAdditional` (R).

---

## `## views/pages/add_kaplist.php`

**Page variable:** `$page = "datamaster";`

**Access roles:** controller default (any of the three levels can create a tenant).

**Data fetch:** `getAllPackage()` (dm_package), `getAllPackageAdditional()` (dm_packageAdditional) → `$arrayAdditional`.

**Rendered structure — `<h1>Company List</h1>`**
`<form action="../../library/configuration/crud_kap.php?status=add" method="POST" enctype="multipart/form-data" autocomplete="off">`

**Fields verbatim**
| Input name | Type | Label | Notes |
|---|---|---|---|
| `company_name` | text, required | `Company Name` | |
| `package` | select `.select2` (`#package`), required | `Package` | option `Choose` |
| `max_direksi` | text readonly | `Max Direksi` | ← AJAX `max_ap` |
| `max_user` | text readonly | `Max User` | ← AJAX `max_auditor` |
| `max_storage` | text readonly | `Max Storage (Gb)` | ← AJAX `max_storage` |
| `direksi_name` | text, required | `Direksi Name` | becomes the DIRECTOR user name |
| `real_username` | text (`#real_username`), required | `Username` (with refresh icon `#toggleUsername`) | auto-generated |
| `real_password` | **text** (`#password`), readonly | `Password` (with refresh icon `#togglePassword3`) | auto-generated, **visible in plain text** |
| `database` | text, required | `Database` | operator-supplied DB name |

- **Anomaly — legacy naming drift:** labels `Max Direksi` / `Max User` actually display the package's `max_ap` / `max_auditor`. The rebuild must pick one vocabulary (AP/Auditor) and keep it consistent with `kaplist_edit`/`kaplist_preview`.
- `crud_kap.php` therefore receives `max_direksi`, `max_user`, `max_storage`, but **only** `company_name`, `package`, `direksi_name`, `real_username`, `real_password`, `database`, `additional[]`, `qty[]` are consumed — the three `max_*` fields are display-only and **silently discarded**.

**Add-on table (`#tableAddAdditional`)** — columns `Additional` | `Qty` | `Action`
- Single default row: hidden `id_detail[]` (empty), select `additional[]` with `Select One`, `qty[]` value `0` (`onkeypress="return hanyaAngka(event)"`), delete button **disabled**.
- `<tfoot>`: `Total Qty` / `<strong id="totalAll">0</strong>` / empty.
- `Insert new row` (`#addRowAdditional`), footer Submit `Submit`.

**Inline JS**
- `phpData.arrayAdditional` + generated `phpData.options`.
- `change #package` → AJAX `fetch.php?status=<encrypt('getPackageDetail')>`, `max_ap==="0"?"Unlimited"` → `#max_direksi`, `response.max_auditor` → `#max_user`, `response.max_storage` → `#max_storage`.
- Recalc total on `.input`, delete on `.delRow`.
- `click #toggleUsername` → `generateUsername(8)` into `#real_username`; `click #togglePassword3` → `generatePassword(8)` into `#password`.
- Document-ready auto-fills both `real_username` and `password` with random 8-char values.

**What `crud_kap.php?status=add` actually does (side-effects the rebuild must replicate or improve)**
1. Rejects duplicate `users.username` → echoes `Username '<x>' already exists.`
2. Rejects duplicate database → echoes `Database '<x>' already exists.`
3. Starts a transaction; `CREATE DATABASE $database`; runs `assets/upload/template_db/template_db.sql` split on `;`.
4. Insert `dm_Company (company_name, package, db_name, status='1', created_at=NOW())`.
5. Insert one `dm_CompanyDetail` row per non-empty `additional[]`.
6. Insert director user: `INSERT INTO users (username,password,name,position,level,direktur,id_company,status,created_at) VALUES (…,'Direksi','direksi','1',$lastId,'1',NOW())` with `md5()` password.
7. Redirect `../../views/pages/kaplist.php?message=success`; on exception, rollback and **echo** `Error: …` (raw error page, no redirect).

**Security anomalies to fix in rebuild:** `md5` password hashing; raw `$_POST` interpolation (only `addslashes`); arbitrary `CREATE DATABASE` from a form field; `autocomplete="off"` hides generated creds from password managers.

**DB tables:** `dm_package` (R), `dm_packageAdditional` (R); writes `dm_Company`, `dm_CompanyDetail`, `users`, plus `CREATE DATABASE <new tenant DB>`.

---

## `## views/pages/kapuser.php`

**Page variable:** `$page = "KAP User";` — not a nav key.

**Access roles:** controller default.

**Data fetch:** `$get_kap = get_userAP();`
- **`get_userAP()` is not defined anywhere in the codebase.** A repo-wide grep returns only this call site (and `get_AllKAP` only its call site in `add_kapuser.php`). Loading this page therefore throws a fatal `Call to undefined function` → **page is fully broken in legacy**.

**Rendered structure — `<h1>AP List</h1>`**
Table `class="table kapuserTable"`, headers verbatim:
| # | Header |
|---|---|
| 1 | *(empty)* |
| 2 | `KAP Name` |
| 3 | `KAP Brance` ← typo, verbatim |
| 4 | `KAP Address` |
| 5 | `Valid Until` |

Row cells:
1. Preview → `kapuser_preview.php?id=<?= urlencode(encrypt($me['id'])) ?>` (`btn-warning`, eye)
   and Edit → **`kapuser_edit.phpid=<?= urlencode(encrypt($me['id'])) ?>`** — **broken href (missing `?` before `id=`)**, and **`kapuser_edit.php` does not exist**.
2–5. `kap_name ?? ""`, `kap_branch ?? ""`, `kap_address ?? ""`, `valid_until ?? ""` (raw, no date formatting).

**DataTables (`.kapuserTable`)**: export csv/excel/pdf, insert → `add_kapuser.php`, tooltip `Insert New Product`.

**Anomalies:** undefined fetch function; misspelled header `KAP Brance`; broken edit link + missing edit page; no status badges; `valid_until` raw string.

**DB tables (intended):** `dm_KAP` (R), `users` (R).

---

## `## views/pages/kapuser_preview.php`

**Page variable:** `$page = "KAP User";`

**Access roles:** controller default.

**Data fetch:** `get_userKAP($id)` →
```
SELECT a.*, b.kap_name FROM users a LEFT JOIN dm_KAP b ON b.id = a.id_kap WHERE a.id_kap='$x'
```
(`$data` = mysqli_result; `$kap = mysqli_fetch_assoc($data)` takes the first row for the heading.)

**Rendered structure — `<h1>Akuntan Publik List</h1>`**
- `<dl class="mb-5"><dt>KAP Name</dt><dd><?= $kap['kap_name'] ?? "" ?></dd></dl>`
- Section heading `<h6 class="fw-bold mb-2">Auditor Public (AP)</h6>`
  Table `class="table exportTable" id="kapuserTable"`, headers: `Full Name` | `Email` | `Position`
  Filter: `strtolower($row['AP']) === '1'`.
- Section heading `<h6 class="fw-bold mb-2">Non-AP</h6>`
  Table `class="table exportTable" id="kapuserTable2"`, same three headers.
  Filter: `strtolower($row2['AP']) !== '1'`.
- Card footer: `<button type="submit" class="btn btn-primary btn-sm px-4">Submit</button>` — **no `<form>` anywhere, no handler → dead button**.
- `.exportTable` DataTable config: `scrollX, responsive, order:[], dom …, buttons [export csv/excel/pdf]`, tooltip `Export`.

**Anomalies:** two `exportTable` tables both get export buttons (fine) but neither has an empty-state; the AP flag is a string compared case-insensitively (`'1'`), so `'TRUE'`/`1` variants behave oddly; dead Submit button; no back link.

**DB tables:** `users` (R), `dm_KAP` (R).

---

## `## views/pages/add_kapuser.php`

**Page variable:** `$page = "KAP List";` — not a nav key.

**Access roles:** controller default.

**Data fetch**
- `get_AllKAP()` — **undefined function** (only call site in repo) → fatal error on load. **Broken.**
- `get_userNUll()` → `SELECT * FROM users WHERE id_kap='0' AND AdminIT IS NULL` (auditors not yet assigned to a KAP).

**Rendered structure — `<h1>KAP User</h1>`**
`<form action="../../library/configuration/crud_kapUser.php?status=add" method="POST">`

- Field: label `Select KAP`, `select class="custom-select select2" name="id_kap"`, first option `<option value="0" disabled>Select KAP</option>`, then options from `get_AllKAP()` (`value=id`, text=`kap_name`). Not `required`.

- Table `class="table table-hover" id="kapuserTable"`, headers verbatim:
| # | Header |
|---|---|
| 1 | `Select Auditor` |
| 2 | `Position` |
| 3 | `Email` |
| 4 | *(empty)* |

  Default row:
  - `select name="id_akun[]" id="id_user1" onchange="get_user(1)"`, option `Select` (value 0, disabled), options from `get_userNUll()`.
  - `input id="position1"` readonly — **`name=""`** (never submitted).
  - `input id="email1"` readonly — **`name=""`**.
  - delete button `btn btn-danger btn-sm` — **disabled**.

- `Insert new row` (`#addrow_KAPUser`) — handled by `setting-addrow.js`, which:
  - reads `phpData.lastID` (= 1),
  - `$.getJSON('../../library/fetch/fetch_userNull.php')` — that file queries `WHERE id_company='0' AND AdminIT IS NULL` (**different column from the server-rendered `id_kap='0'`** — the two lists disagree),
  - injects a new row whose delete button has class `delrow_kapuser` and **is** wired to remove the row (no `disabled`) — asymmetric with the default row.
- Footer Submit `Submit`.

**Inline JS**
- `var phpData = { lastID: <?= json_encode($i++) ?> }` → 1.
- `get_user(x)`: reads `#id_user{x}`, `fetch('../../library/fetch/fetch_getUser.php?id_user=' + id_user)` → `data.result[0]`, writes `position` and `email` into `#position{x}` / `#email{x}`; clears both when empty; `console.log`/`console.warn` left in.

**What `crud_kapUser.php?status=add` does**
- Loops `$_POST['id_akun']`, `UPDATE users SET ap='1', id_kap='$id_kap' WHERE id=$id_akun` (unparameterised, string-interpolated).
- Redirects `kapuser.php?message=Success` / `?message=Error`. `kapuser.php` never reads `message`, so both outcomes are silent.
- Users already assigned are never re-checked; no un-assign path exists in the UI.

**Anomalies:** undefined `get_AllKAP()`; mismatch between `id_kap='0'` (server) and `id_company='0'` (AJAX row-add); `name=""` on readonly fields; disabled delete on the first row only; no cap on auditors vs. package `max_auditor`.

**DB tables:** `dm_KAP` (R, intended), `users` (R/W).

---

## `## views/pages/client.php`

**Page variable:** `$page = "client";` (highlights "Client" nav).

**Access roles:** controller default.

**Data fetch**
- `all_Company()` → `SELECT a.id, a.company_name, a.db_name FROM dm_Company a WHERE a.status=1` (fills the company filter).
- All live data is client-side: `GET ../../library/fetch/fetch_onlineUser.php?status=listUser&filterTime=<v>&filterCompany=<v>`.
- `fetch_onlineUser.php` fans out per tenant DB: `SELECT a.id, a.id_user, a.longtitude, a.altitude, a.ip, a.created_at, b.name, b.image, c.company_name, b.AdminIT FROM <tenant_db>.session a LEFT JOIN db_cpKonstruksi.users b … LEFT JOIN db_cpKonstruksi.dm_Company c …`
  with time windows `NOW() - INTERVAL 10 MINUTE`, `CURDATE()`, `YEARWEEK(...,1)=YEARWEEK(CURDATE(),1)`, `MONTH()/YEAR()`.
- **Bug in the AJAX endpoint:** `if ($status = 'listUser')` uses assignment, so the branch always runs regardless of `status`.

**Rendered structure**
- `<link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css" />`
- `<h1>Client</h1>` in a `col-md-8`; a commented-out Map/Table nav-pill block sits beside it (dead markup).
- Card **`Client Mapping`** — body `p-0`, `<div id="map_online_users"></div>` styled `height:400px; width:100%`.
- Card **`User List Online`**
  - `card-tools` (width 500px) with three controls:

| Control | Element | Options |
|---|---|---|
| Time filter | `select #FilterTime .select2` | `Now` (`now`), `Today` (`today`), `This Week` (`Tweek`), `This Month` (`Tmonth`) |
| Company filter | `select #FilterCompany .select2` | `All` (`0`) + every active company (`value=id`) |
| Export | `button #exportExcel` `btn btn-success` | label `Export` |

  - Table `class="table table-hover font-12 table-striped"`, headers verbatim:

| # | Header | Width |
|---|---|---|
| 1 | `No.` | 10% |
| 2 | `Client Name` | |
| 3 | `Company Name` | |
| 4 | `IP Address` | |
| 5 | `Location` | |
| 6 | `Last Login` | 20% |

  - `<tbody id="online-users">` — HTML comment `<!-- MENAMPILKAN DATA ONLINE -->`; **no empty-state row**.

**Inline JS (the whole page is JS-driven)**
- Leaflet map, `setView([-6.2, 106.8], 12)`, OSM tile layer, attribution `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`; `markersLayer = L.layerGroup()`.
- Auto refresh every `2 * 60 * 1000` ms; re-fires on filter change; aborts in-flight fetch and geocode queue.
- Reverse geocode via `https://nominatim.openstreetmap.org/reverse?lat=&lon=&format=json`, **1 request / 1000 ms**, cache keyed `"lat,lon"`. UI strings: `` `Alamat: ${cached}` ``, `` `Alamat: (loading...)` ``, `"(gagal load)"`, fallback `'-'`. Nominatim's User-Agent requirement is acknowledged in a code comment and not implemented.
- Row build (`textContent`, no HTML injection): `(index+1) + '.'`, `name ?? '-'`, `company_name ?? '-'`, `ip ?? '-'`, location cell, `created_at` → `new Date(...).toLocaleString()` or raw string or `'-'`.
- Marker popup: `` `<b>${name}</b><br>Company: ${company_name}<br><i>Alamat akan dimuat otomatis...</i>` `` then replaced with `Alamat: ${address}`.
- `map.fitBounds(bounds,{padding:[30,30]})` when any markers exist.
- Export (SheetJS `xlsx@0.18.5`): sheet `Online Users`; header row `["No.", "Client Name", "Company Name", "IP Address", "Location", "Last Login"]`; location values `Alamat: …` or `Alamat: (belum ter-load)`; filename `` `online_users_${YYYY}-${MM}-${DD}_(${HH}:${MM}).xlsx` ``; empty-data guard `alert("Data masih kosong. Coba load dulu ya 🙂")`.

**Hard-coded / anomalous values**
- Field mapping `altitude`→latitude, `longtitude`→longitude (typos persist in the tenant `session` table).
- "Last Login" is actually the **session `created_at`** (last activity), not a login timestamp.
- Map default centre `-6.2, 106.8` (Jakarta) hard-coded.
- `This Week` / `This Month` values are `Tweek` / `Tmonth` (non-standard tokens).

**DB tables:** `dm_Company` (R), `<tenant_db>.session` (R, dynamic per company), `db_cpKonstruksi.users` (R), `db_cpKonstruksi.dm_Company` (R).

---

## `## views/pages/client_table.php`

**Page variable:** `$page = "client";`

**Access roles:** controller default.

**Data fetch:** **none.** No PHP query, no AJAX. The page is a static mock-up.

**Rendered structure**
- Nav pills (live here, commented out in `client.php`): `Map` → `client.php`, `Table` → `client_table.php` (active).
- `<h1>Client</h1>`.
- Table `class="table table-hover font-14 table-striped"`, headers verbatim:

| # | Header | Width |
|---|---|---|
| 1 | *(empty)* | 10% |
| 2 | `Client Name` | |
| 3 | `KAP Name` | |
| 4 | `Last Login` | 20% |

**Body rows are hard-coded dummy data:**
| Icon | Client Name | KAP Name | Last Login |
|---|---|---|---|
| `<i class="fas fa-circle text-success"></i>` | `Dimaz Ichsan Wicaksono` | `KAP Budiandru` | `2024-01-01 12:00:00` |
| `<i class="fas fa-circle text-secondary"></i>` | `Arin` | `KAP Budiandru` | `2024-01-01 09:00:00` |

**Anomalies:** 100% hard-coded (names, KAP, timestamps); online/offline is conveyed only by a coloured dot with no legend; column set (`KAP Name`) diverges from the real map page (`Company Name`); no DataTable, no filters, no export. This is a prototype screen that must be either wired to real data or dropped in the rebuild.

**DB tables:** none.

---

## `## views/pages/product.php`

**Page variable:** `$page = "product";` — **no "Product" item exists in the nav** → orphan page, reachable only by URL.

**Access roles:** controller default.

**Data fetch:** `$say = get_product();`
```
SELECT a.*, b.category FROM product a LEFT JOIN category b ON a.id_category=b.id
WHERE a.status='1' ORDER BY a.ordering ASC
```

**Rendered structure — `<h1>Product</h1>`**
Table `class="table table-hover productTable"`, headers verbatim:
| # | Header | Width |
|---|---|---|
| 1 | *(empty)* | `max-width: 6rem` |
| 2 | `Product` | |
| 3 | `Category` | |
| 4 | `Order` | |

Row cells:
1. Preview → `preview_product.php?id=<?= urlencode(encrypt($row['id'])) ?>` (`btn-warning`, eye) — **`preview_product.php` does not exist → dead link**; Delete → `href="javascript:void(0);"` `btn-danger` `data-id="<enc id>"` `onclick="confirmDelete(this)"`.
2–4. `product_name`, `category`, `ordering`.
- **No `.productTable` DataTable config exists** in `setting-datatables.js` (only `kaplistTable`, `kapuserTable`, `announcementTable`, `packageTable`, `packageAdditionalTable`, `clientsTable`, `dmCertificateTable`, `#tableBanner`, `.galleryTable`, `.eventTable`, `.kuisionerTable`) → the table renders as a plain unordered HTML table. Likely an oversight, since every sibling list has search/export.

**Inline JS**
```js
function confirmDelete(el) {
  const id = el.getAttribute('data-id');
  Swal.fire({ title:'Are you sure?', text:'This data will be permanently deleted!',
    icon:'warning', showCancelButton:true,
    confirmButtonText:'Yes, delete it!', cancelButtonText:'Cancel' })
  .then(r => { if (r.isConfirmed)
    window.location.href = '../../library/configuration/crud_product.php?kategori=delete&id=' + id; });
}
```
- `crud_product.php?kategori=delete` performs a **soft delete**: `UPDATE product SET status='hidden' WHERE id='$id'` — so the confirmation copy *"permanently deleted"* is misleading.

**Anomalies:** orphan nav entry; missing preview page; misleading delete copy; no DataTable; no Add/Edit UI on the page (add exists only in `crud_product.php`, no form in this batch); category is joined, so a product with `id_category` NULL shows blank.

**DB tables:** `product` (R/W), `category` (R), `file_product` (W on add/edit paths in crud).

---

## `## views/pages/account_setting.php`

**Page variable:** `$page = "project";` — **not a nav key** (leftover from another app); `$aside = "show";` is set but `aside.php` never reads it.

**Access roles:** controller default — note this page has **no ownership check**: any of the three levels can open `account_setting.php?id=<base64 of any user id>` and change that user's password (the `getwho` query is unconstrained).

**Data fetch:** `$id = decrypt($_GET['id']); $say = getwho($id);`
`SELECT a.* FROM users a WHERE a.id='$id'`.

**Rendered structure**
- `<h3>Setting Account</h3>` inside its own card.
- Left card (`col-md-4`, `card-primary card-outline`, `box-profile`):
  - Avatar: `<img … src="../../../library/file/<?= $id_kap ?>/profile/<?= $id ?>/<?= $data['image'] ?>" onerror="this.src='../../assets/img/users/default.png'" alt="User profile picture">`
    - **`$id_kap` is undefined on this page** → `src` begins `…/file//profile/…` → image always broken, falls back to default. The path prefix is also wrong (`../../../` from `views/pages/` escapes the project root).
  - `<h3 class="profile-username text-center"><?= $data['name'] ?></h3>`
  - `<p class="text-muted text-center"><?= $data['position'] ?></p>`
  - Form `action="../../library/configuration/data-master/personal-information.php?kategori=changephoto&id=<?= $data['id'] ?>"` `method="post"` `autocomplete="off"` `enctype="multipart/form-data"`
    - label `Change Picture`, `<input type="file" name="newimage" accept=".png, .jpg, .jpeg">`
    - submit `Change` (`btn btn-primary btn-sm px-4`)
    - **The target file `library/configuration/data-master/personal-information.php` does not exist** (no `data-master/` directory under `library/configuration/`) → photo upload is dead.
- Right card (`col-md-8`):
  - A commented-out tab header (`Personal` / `Password`) remains in source.
  - `<h3>Personal Information</h3>` + `<dl class="account-setting">`: `<dt>Full Name</dt><dd><?= $data['name'] ?? "-" ?></dd>`, `<dt>Email</dt><dd><?= $data['email'] ?></dd>`
  - Hidden tab panel `#tab_2`, `<h3>Change Password</h3>`, form `id="formChangePassword"` `action="../../../library/configuration/data-master/personal-information.php?kategori=changepassword"` (again, **target does not exist**):

| Input | Type | Label / text |
|---|---|---|
| `id` | hidden | value `$data['id']` |
| `new` (`#newPassword`) | password, required | `Insert new password` + eye toggle |
| `confirm` (`#confirmPassword`) | password, required | `Retype password` + eye toggle |

  - Helper texts: `<small id="passwordWarning">Password tidak sama</small>`, `<small id="passwordSuccess">Password sesuai</small>` (both `d-none` by default and never toggled by any handler — **dead elements**).
  - Submit: `<button type="button" id="btnChangePassword" class="btn btn-primary btn-sm w-100">Submit</button>`.

**Inline JS**
- `input[type=file]` `change` → allows only `image/png`,`image/jpeg`,`image/jpg`, else `alert('Only PNG and JPEG files are allowed')` and clears the field.
- `#btnChangePassword` click:
  1. Iterates `input[required], select[required]` inside `#formChangePassword`; empty → focus + SweetAlert `There are still empty fields`.
  2. `isSQLInjection(confirm)` / `isSQLInjection(password)` → **copy is wrong** (it is a password check, but messages read `Invalid Username!` / `Username can only use uppercase letters, lowercase letters, numbers, and underscores.`).
  3. `password != confirm` → SweetAlert `Password doesn't match!`.
  4. AJAX `POST ../../../library/configuration/data-master/personal-information.php?kategori=changepassword` with `{id_user: encrypt(id_user), new: encrypt(password)}`, `dataType:'json'`; success → SweetAlert from `data.icon/title/text`, then force logout `window.location.href = '../../library/session/logout.php'`; failure → alert from response.
- `toggleVisibility(inputId, iconId)` swaps `fa-eye` ⇄ `fa-eye-slash`.
- `DOMContentLoaded`: listens to `mousemove`, and when cursor is within `distance < 1000` px of the file input it sets `inputFile.style.display='none'` and `message.style.display='block'` — `message` (`#message`, and `#changePicture`) **do not exist**, so this throws a `TypeError` on the first mouse move and hides the upload control permanently. Dead/broken interaction.

**Anomalies summary:** undefined `$id_kap`; wrong relative path depths (`../../../`); missing `data-master/personal-information.php`; tabs unreachable (headers commented out); password-mismatch helpers never shown; "Username" wording in password validation; mousemove block broken; **no ownership/role check on the `id` parameter** (horizontal privilege escalation — any allowed-level user can reset any user's password).

**DB tables:** `users` (R; W intended via missing endpoint).

---

## `## views/pages/ticket.php`

**Page variable:** `$page = "ticket";`

**Access roles:** controller default, plus an **in-page role branch**:
- `it_head` or `superadmin` → `getAllTicket()` (all tickets)
- otherwise (`it_staff`) → `getAllTicketStaff($_SESSION['id'])` → `WHERE a.id_pic='$x'` (only tickets assigned to me)

**Data fetch (both queries)**
```
SELECT a.*, b.name AS name_user, c.company_name AS name_company
FROM ticket a LEFT JOIN users b ON a.id_user=b.id
LEFT JOIN dm_Company c ON b.id_company=c.id
[WHERE a.id_pic='$x'] ORDER BY a.created_at DESC
```

**Rendered structure — `<h1>Ticket</h1>`**
Table `class="table dataTable table-bordered table-striped"` (id deliberately empty — `$(".dataTable").DataTable({})` is the default config, so it *does* get DataTables with default options: 10 rows, search, sort).

**Headers verbatim**
| # | Header |
|---|---|
| 1 | `Aksi` |
| 2 | `No Ticket` |
| 3 | `Title` |
| 4 | `Client` |
| 5 | `Category` |
| 6 | `Priority` |
| 7 | `Status` |

**Row cells**
1. Actions:
   - `ticket_preview.php?id=<?= urlencode(encrypt($data['id'])) ?>` — `btn-sm btn-warning`, `title="Ticket Detail"`, eye icon.
   - Only when `$data['status'] != "3"`: `<a href="#" class="btn btn-sm btn-primary" title="Close Ticket" onclick="closeTicket('<enc id>')">` with `<i class="fa-solid fa-clipboard-check"></i>`.
2. `ticket_number`
3. `title`
4. `<?= $data['name_user'] ?> (<?= $data['name_kap'] ?>)` — **`name_kap` is never selected by the query** (it is `name_company`) → renders `Client ( )` with an empty parenthesis every time.
5. Category — `badge badge-danger w-100`, text: `1`→`Bug Report`, `2`→`Data Adjustment Request`, else→`Others`.
6. Priority badges:

| Code | Label | Badge class |
|---|---|---|
| `1` | `Critical` | `badge-danger` |
| `2` | `High` | `badge-danger` |
| `3` | `Medium` | `badge-warning` |
| `4` | `Low` | `badge-warning` |
| other | `Undetermined` | `badge-secondary` |

7. Status badges:

| Code | Label | Badge class |
|---|---|---|
| `0` | `Open` | `badge-warning` |
| `1` | `On Process` | `badge-primary` |
| else (incl. `2`, `3`) | `Close` | `badge-success` |

- **Inconsistency:** the close-button guard tests `status != "3"` while the status vocabulary is `0/1/2`; `3` is never written by `crud_ticket.php`. The guard is effectively always true and the mapping has no dedicated `3` label.

**Inline JS — `closeTicket(x)`**
SweetAlert2 with `input:'textarea'`, `inputPlaceholder:'Type your feedback here...'`, title `Close Ticket`, `confirmButtonText:'Submit'`, `cancelButtonText:'Cancel'`, `confirmButtonColor:'#3085d6'`, `cancelButtonColor:'#d33'`, `inputAttributes:{rows:10}`, validator → `Feedback must be filled!`. On confirm it shows `Swal.fire('Terkirim!', \`Terima kasih atas feedback Anda: "…"\`, 'success')`.
- **Dead action:** `x` is never used and **no HTTP request is made**. Closing a ticket from the list does nothing beyond a local toast. The only real status change path is `ticket_preview.php` → `crud_ticket.php?status=add_pic`.

**Anomalies:** broken Client cell (`name_kap`); dead close action; `status 3` phantom; staff see only their own tickets but the page gives no indication of that scoping; no filters/search beyond DataTables defaults; the `Aksi` header is Indonesian while all other headers are English.

**DB tables:** `ticket` (R), `users` (R), `dm_Company` (R).

---

## `## views/pages/ticket_preview.php`

**Page variable:** `$page = "ticket";`

**Access roles:** controller default, plus head-only editing (see below). `$id = !empty($_GET['id']) ? decrypt($_GET['id']) : ""` — **empty `id` renders a blank page** (all queries `WHERE id=`), no 404.

**Data fetch calls**
| Call | Query |
|---|---|
| `getTicket($id)` | `SELECT a.*, b.name AS name_user, c.name AS name_pic FROM ticket a LEFT JOIN users b ON a.id_user=b.id LEFT JOIN users c ON a.id_pic=c.id WHERE a.id=$id` |
| `getTicketAttachment($id)` | `SELECT a.*, b.id_kap FROM ticket_file a LEFT JOIN ticket b ON a.id_report=b.id WHERE a.id_report='$id' ORDER BY id ASC` |
| `getTicketLog($id)` | `SELECT * FROM ticket_log WHERE id_ticket='$id' ORDER BY id ASC` |
| inline (head only) | `SELECT *FROM users WHERE id_kap='0' AND (level='it_head' OR level='it_staff')` — PIC picker |

**Rendered structure — `<h1>Detail Ticket #<?= $dataTicket['ticket_number'] ?></h1>`**

*Left column (`col-md-5`)*
**Card `Ticket Information`** (icon `fa-solid fa-circle-exclamation fa-xs mr-1 text-muted`), form `action="#" id="formTicket"`, `<ul class="list-group list-group-unbordered mb-3">`:

| Row | Head (`it_head`/`superadmin`) | Staff (else) |
|---|---|---|
| **Status** | `select name="status_ticket" required` — `Open` (`0`, `disabled`), `On Progress` (`1`), `Close` (`2`), selected per current value | badge `Open` (`badge-warning`) / `On Process` (`badge-primary`) / `Close` (`badge-success`), `float-right px-4` |
| **Client** | `name_user` text | same |
| **Kategori** | badge `badge-danger float-right px-4` — `1`→`Bug Report`, `2`→`Data Adjustment Request`, else→`Others` | same |
| **Tanggal** | `created_at` raw value | same |
| **PIC** | `select name="pic" required`, placeholder `Select PIC` (empty, `selected disabled`), options = users with `id_kap='0'` and level `it_head`/`it_staff` | `name_pic` text |
| **Priority** | `select name="priority" required` — `Select Priority` (empty disabled), `1 Critical`, `2 High`, `3 Medium`, `4 Low` | badge — `1`→`Critical` (danger), `2`→`High` (danger), `3`→`Medium` (warning), else→`Low` (warning) |

- Footer: `<button type="button" class="btn btn-sm btn-primary px-4" onclick="Kirim()">Submit</button>`
- **Bug:** the `Status` select's first option is `disabled` *and* `selected` when status is `0`; with `required` on the select, submitting a still-`Open` ticket is blocked by HTML5 validation until the operator picks a non-disabled option.

**Card `History Ticket`** (icon `fa-solid fa-clock-rotate-left`)
`div.timeline`; per log row (`$getLog`):
- `type == "Open"` → `<i class="fas fa-envelope bg-blue"></i>` timeline item
- `type == "Progress"` → `<i class="fas fa-check bg-green"></i>` timeline item
- both render `<span class="time"><?= formatRelativeDate($log['created_at']) ?></span>` and `<h4 class="timeline-header" style="font-size: 0.875rem;"><?= $log['note'] ?></h4>`
- **`type == "Close"` is written by `crud_ticket.php` but has no branch here → closed-ticket history entries are silently dropped.**

*Right column (`col-md-7`)*
**Card `Detail`**
- `<h5><strong>Subject : <?= $dataTicket['title'] ?></strong></h5>` + `<hr>` + `<p><?= $dataTicket['detail'] ?></p>` (raw HTML, no escaping).
- Attachment gallery: `<div class="small-images" role="list">` with one `<img>` per `$getAttachment` row, `src="https://developer.auditra.id/library/file/<?= $row['id_kap'] ?>/ticket/<?= $id ?>/<?= $row['filename'] ?>"`, `title="<?= $row['filename'] ?>"`, `loading="lazy"`, `role="listitem" tabindex="0"`.
  - **Hard-coded external host `developer.auditra.id`** — the rebuild must use the app's own base URL. Comment in source: `<!---- BATASIN 15 GAMBAR TERBARU ---->` ("limit to the newest 15 images") — the limit is **not implemented**.
- `<div class="lightbox" role="dialog" aria-modal="true" aria-label="Image preview"><img src="" alt=""></div>`
- `card-footer card-comments` → `<div id="divChat">` (filled by AJAX).
- Comment composer: form `id="formComment"`; avatar `../../assets/img/upload/users/<?= $_SESSION['image'] ?>` (**different directory than the navbar's `assets/img/users/`** — one of the two is wrong) with `onerror` → default; `input type="text" id="comment_text" name="message" placeholder="Type Message ..." class="form-control form-control-sm" required`; send button `btn btn-primary btn-sm` with `fa-solid fa-paper-plane`, `onclick="sendComment()"`.

**Inline JS**
- Lightbox: click / Enter / Space on any `.small-images img` → `openLightbox(src, alt)` (sets `lightbox.classList.add('active')`, `body.style.overflow='hidden'`); click on lightbox or `Escape` → `closeLightbox()`.
- `Kirim()`:
  1. Validates `input[required], select[required], textarea[required]` inside `#formTicket`; empty → focus + SweetAlert `There are still empty columns!` (1500 ms).
  2. `new FormData(form)`, appends `id_ticket` = `<?= json_encode($id) ?>`.
  3. `$.ajax` `POST ../../library/configuration/crud_ticket.php?status=<encrypt('add_pic')>`, `processData:false`, `contentType:false`, `dataType:'json'`; success → SweetAlert `data.message` then `location.reload()`; failure → `data.message`; transport error → `Failed!` and `console.error(xhr.responseText)`.
- `sendComment()`: validates the message field (`The message is still empty.`), `POST crud_ticket.php?status=<encrypt('add_comment')>` with `{id_ticket: encrypt(id), message: encrypt(message)}`; success → clear input + `loadChat()`; errors → `data.message` / `An error occurred while sending the comment.`
- `loadChat()`: `POST crud_ticket.php?status=<encrypt('get_chat')>` with `{id_ticket: encrypt(id)}`.
  - Empty response → `$('#divChat').html('<p id="no-chat-msg" class="text-center text-muted">No comments yet.</p>')`.
  - Otherwise diffs `comment-<id>` nodes (removes vanished ones with `fadeOut(300)`, appends new ones with `fadeIn()`), auto-scrolls `#divChat` to bottom.
  - Comment HTML: `../../library/file/${chat.id_kap}/profile/${chat.id_user}/${chat.pp}` avatar, `chat.nameUser`, `chat.created_at`, `chat.comment` — **all interpolated unescaped into a template string** (stored-XSS vector).
- `#comment_text` `keypress` `which===13 && !shiftKey` → `sendComment()` (no newline support despite it being conceptually a message box).
- `setInterval(loadChat, 5000)` — comment in source says *"Cek komentar baru dari database setiap 3 detik"* but the interval is **5000 ms** (doc/code mismatch); plus one `loadChat()` on document ready.

**What `crud_ticket.php` does for these calls (behavioural contract to preserve)**
- `add_pic`: `UPDATE ticket SET id_pic, priority, status`; inserts `ticket_log` with `type` = `Open`/`Progress`/`Close` mapped from `status_ticket` and note `Ticket in progress by <b>name</b>`; returns `{success:true, message:'Comment added successfully.'}`.
- `add_comment`: inserts `ticket_comments` (`status='0'`); returns `{success:true, message:'Comment added successfully.'}`.
- `get_chat`: returns `ticket_comments` joined to `users` (`nameUser`, `pp`, `id_kap`), `created_at` passed through `formatRelativeDate()`.
- `read` (`crud_ticket.php?status=read`) exists server-side (`ticket_read` insert) but **no page in this batch calls it** — unread tracking is unused UI-wise.

**Anomalies:** hard-coded `developer.auditra.id`; avatar path mismatch (`assets/img/upload/users/` vs `assets/img/users/`); `Close` log type unrendered; "15 images" limit comment with no implementation; disabled-and-selected status `0` blocks submit; only `it_head`/`superadmin` can edit status/PIC/priority (staff cannot change state at all, and `it_staff` PIC assignment is allowed for heads but not for the staff themselves); stored XSS in comment rendering.

**DB tables:** `ticket` (R/W), `users` (R), `ticket_file` (R/W), `ticket_log` (R/W), `ticket_comments` (R/W), `ticket_read` (W, unused).

---

## Cross-page status / type code maps (consolidated)

**`ticket.status`**
| Code | List label (`ticket.php`) | Preview staff badge | Preview head select |
|---|---|---|---|
| `0` | Open (warning) | Open (warning) | `Open` (disabled option) |
| `1` | On Process (primary) | On Process (primary) | `On Progress` |
| `2` | Close (success) | Close (success) | `Close` |
| `3` | Close (success) — close button hidden | Close (success) | not offered |

**`ticket.priority`**
| Code | Label | List badge | Preview badge |
|---|---|---|---|
| `1` | Critical | danger | danger |
| `2` | High | danger | danger |
| `3` | Medium | warning | warning |
| `4` | Low | warning | warning (`else` branch) |
| other | Undetermined | secondary | `Low` (`else` branch — different fallback!) |

**`ticket.type`**
| Code | Label |
|---|---|
| `1` | Bug Report |
| `2` | Data Adjustment Request |
| other / `99` | Others |
- Creation-side mapping in `crud_ticket.php`: `1→'BR'`, `2→'DA'`, `99→'OT'`; ticket number = `<prefix><YYYYMMDD><8-digit sequence starting 00000001>`.

**`anouncement.type`**
| Stored | Label |
|---|---|
| `private` | Private |
| anything else (incl. `public`) | Public |

**`users.status`** — `'3'` is excluded from `get_CountUser()` (treated as deleted/inactive); no UI anywhere in this batch sets or displays it.

**Add-on IDs (hard-coded in `get_AllCompany()` SQL):** `1`=Auditor, `2`=Storage (×10 GB), `3`=Substantive, `4`=Support.

---

## Dead / broken UI register (batch A)

| Page | Issue |
|---|---|
| aside.php | Brand `index.php` does not exist; 5 concurrent jQuery versions loaded |
| dashboard.php | "Total Event" hard-coded `4`; `$data4` undefined; `payment.php` link dead; insert-button tooltip "Insert New Product" wrong for Announcement |
| kaplist.php | `#newPassword` set on a page with no such element; `*10` storage multiplier hard-coded; `max_ap` 0 rendered as `0` not `Unlimited` |
| kaplist_edit.php | Delete buttons `disabled` on all persisted add-on rows; literal `Unlimited` in numeric field; add-ons not reflected in Max Auditor/Storage |
| kaplist_preview.php | Shows package base quotas, not purchased totals (contradicts list) |
| add_kaplist.php | `Max Direksi`/`Max User` labels for `max_ap`/`max_auditor`; generated password in a visible text field; `md5` hashing |
| kapuser.php | `get_userAP()` undefined → fatal; header typo `KAP Brance`; edit href `kapuser_edit.phpid=` broken + target missing |
| kapuser_preview.php | Stray Submit button with no form/handler |
| add_kapuser.php | `get_AllKAP()` undefined → fatal; `id_kap='0'` vs `id_company='0'` mismatch; `name=""` on readonly fields |
| client.php | `altitude`/`longtitude` swapped semantics; "Last Login" is session `created_at`; `if ($status = 'listUser')` assignment bug in endpoint |
| client_table.php | Entire page hard-coded dummy data |
| product.php | Orphan nav-less page; `preview_product.php` missing; "permanently deleted" copy vs soft delete; no DataTable config |
| account_setting.php | `$id_kap` undefined; `data-master/personal-information.php` missing (photo + password dead); tabs unreachable; mousemove block throws; no ownership check |
| ticket.php | `name_kap` not in query → empty `( )`; `closeTicket()` never persists; phantom `status 3` |
| ticket_preview.php | Hard-coded `developer.auditra.id`; avatar dir mismatch; `Close` timeline entries dropped; disabled+selected status 0; XSS in chat render; 3s comment vs 5s code |

---

## Per-page DB table matrix (read / write)

| Page | Reads | Writes |
|---|---|---|
| controller.php | — | — |
| aside.php | `users` (session values only, no query) | — |
| dashboard.php | `anouncement`, `users`, `dm_Company`, `event` | `anouncement` (add/delete via modal + crud) |
| kaplist.php | `dm_Company`, `dm_package`, `dm_CompanyDetail` | — |
| kaplist_edit.php | `dm_Company`, `dm_package`, `dm_packageAdditional`, `dm_CompanyDetail` | `dm_Company` (UPDATE), `dm_CompanyDetail` (INSERT/UPDATE/DELETE) via `crud_kap.php?status=edit` |
| kaplist_preview.php | `dm_Company`, `dm_package`, `dm_CompanyDetail`, `dm_packageAdditional` | — |
| add_kaplist.php | `dm_package`, `dm_packageAdditional` | `dm_Company`, `dm_CompanyDetail`, `users`, `CREATE DATABASE <tenant>`, tenant schema from `template_db.sql` via `crud_kap.php?status=add` |
| kapuser.php | `dm_KAP`, `users` (intended; function undefined) | — |
| kapuser_preview.php | `users`, `dm_KAP` | — |
| add_kapuser.php | `dm_KAP` (undefined fn), `users` | `users` (`ap='1'`, `id_kap`) via `crud_kapUser.php` |
| client.php | `dm_Company`, `<tenant_db>.session` (per company), `users`, `db_cpKonstruksi.dm_Company` | — |
| client_table.php | — | — |
| product.php | `product`, `category` | `product` (`status='hidden'` on delete); `file_product` on add/edit paths |
| account_setting.php | `users` | `users` (intended, endpoint missing) |
| ticket.php | `ticket`, `users`, `dm_Company` | — |
| ticket_preview.php | `ticket`, `users`, `ticket_file`, `ticket_log`, `ticket_comments` | `ticket` (UPDATE status/PIC/priority), `ticket_log` (INSERT), `ticket_comments` (INSERT), `ticket_file` (INSERT on create path), `ticket_read` (unused) |

**Schema notes for the rebuild:** `dm_Company(company_name, package, db_name, status, created_at, updated_at)`,
`dm_CompanyDetail(id_company, id_additional, qty, status, created_at, updated_at)`,
`dm_package(id, name, max_ap, max_auditor, max_storage)`,
`dm_packageAdditional(id, name, duration, price)`,
`dm_KAP(id, kap_name, kap_branch, kap_address, valid_until)`,
`users(id, username, password, name, position, level, direktur, id_company, id_kap, ap, AdminIT, status, image, email, created_at)`,
`anouncement(id, id_user, title, type, content, created_at)`,
`ticket(id, id_kap, id_user, id_pic, type, ticket_number, title, detail, priority, status, created_at)`,
`ticket_file(id, id_report, filename, created_at)`, `ticket_log(id, id_ticket, id_user, type, note, created_at)`,
`ticket_comments(id, id_ticket, id_user, comment, status, created_at)`, `ticket_read(id, id_ticket, id_user, status, created_at)`,
`product(id, id_category, product_name, shipped, description, ordering, status, created_at, updated_at)`,
`category(id, category)`, `file_product(id, id_product, file, status, created_at)`,
`session(id, id_user, longtitude, altitude, ip, created_at)` — per-tenant DB.

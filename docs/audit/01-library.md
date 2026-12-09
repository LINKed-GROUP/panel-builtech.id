# Legacy PHP Library Layer — Technical Inventory

Source: `/home/lazuardidimas/playground/panel_builtech` (READ-ONLY). DB: MariaDB `db_cpKonstruksi`. Auth: `md5(password)` in `users.password`, session vars `level/id/username/name/image/email/status/position/password`; roles `it_head`, `it_staff` (+ `superadmin` checked in controller.php). `encrypt()`/`decrypt()` = `base64_encode`/`base64_decode`. `$page` drives nav active state. `$call` is the mysqli connection.

## library/configuration/crud_anouncement.php

- HTTP trigger: GET `?status=` (decrypted). No session_start() call (relies on caller).
- Branch `add`: POST fields `id_user`, `type`, `title`, `content`. `addslashes()` on title/content.
  - SQL: `INSERT INTO anouncement (id_user,title,\`type\`,content,created_at) VALUES ('$id_user','$title','$type','$content',NOW())`
  - Transaction: none.
  - Side effects: INSERT row. No files.
  - Response: redirect `HTTP_REFERER?message=success` or `?message=error`.
- Branch `delete`: GET `?id=` (decrypted). Transaction `mysqli_begin_transaction`/`commit`/`rollback`.
  - SQL: `DELETE FROM anouncement WHERE id = '$id'`
  - Side effects: DELETE row. No files.
  - Response: redirect `../../views/pages/dashboard.php?message=success` or `?message=error`.
- Else: `echo "config"`.

## library/configuration/crud_banner.php

- HTTP trigger: GET `?status=` (decrypted). Content-Type: application/json.
- Branch `add`: POST `title`, `start_date`, `end_date`; FILES `baner`. Validates allowed ext `jpg,jpeg,png,webp`. Transaction.
  - Files written: `../../assets/img/upload/banner/{time}_{safeName}`.
  - SQL: `INSERT INTO website_banner ( title, \`start_date\`, \`end_date\`, \`url\`, \`file\`, status, created_at) VALUES ('$title', '$start_date', '$end_date', '$uploadDir', '$fileNameNew', '0', NOW())` (`$uploadDir` = `../../assets/img/upload/banner/`).
  - Copy: "Invalid Data!", "File not found!", "Invalid file format!", "Data saved successfully!", "Failed!", "Gagal upload file utama".
  - Response JSON: `{success:true/false, message}`.
- Branch `delete`: GET `?id=` (decrypted). Transaction. SELECT then unlink file, then DELETE.
  - SQL: `SELECT url, file FROM website_banner WHERE id='$id'`; `DELETE FROM website_banner WHERE id='$id'`.
  - Copy: "Invalid ID!", "Data saved successfully!", "Failed!".

## library/configuration/crud_category.php

- HTTP trigger: GET `?kategori=` (NOT decrypted — raw).
- Branch `add`: POST `category`. `addslashes()`.
  - SQL: `INSERT INTO category (category, status, created_at) VALUES ('$category', '1', NOW())`
  - Redirect `../../views/pages/category.php?message=Success|Error`.
- Branch `edit`: GET `?id=` (decrypted); POST `category`.
  - SQL: `UPDATE category SET category = '$category', updated_at=NOW() WHERE id='$id'`
- Branch `delete`: GET `?id=` (decrypted) — soft delete.
  - SQL: `UPDATE category SET status = 'hidden' WHERE id='$id'`

## library/configuration/crud_certificate.php

- HTTP trigger: GET `?status=` (raw, NOT decrypted).
- Branch `add`: POST `nama`; FILES `file`. Uploads to `../../assets/img/upload/certificate/`, filename = `$nama.$ext` (no uniqueness guard — overwrites). Transaction.
  - SQL: `INSERT INTO \`dm_Certificate\` (\`name\`, \`file\`, \`status\`, created_at) VALUES ('$nama', '$fileNameNew', '0', NOW())`
  - Copy: "Gagal upload file utama", "Error upload pada file (kode error: {$fileError})".
  - Redirect `../../views/pages/dm_certificate.php?message=success|error`.
- Branch `edit`: GET `?id=` (decrypted); POST `nama`, `fileOld`; FILES `file`. Deletes old file if new uploaded. Transaction.
  - SQL: `UPDATE dm_Certificate SET \`name\` = '$nama', \`file\` = '$fileNameNew', updated_at = NOW() WHERE id = '$id'`
  - Note: on catch, echoes `$e->getMessage()` (leaks DB errors).
- Branch `delete` (GET `?status=delete`): GET `?id=` (decrypted), `?file=`. Soft delete (status='2'). Transaction.
  - SQL: `UPDATE \`dm_Certificate\` SET \`status\`='2' WHERE id='$id'`
  - Redirect `?message=deleted|error`.

## library/configuration/crud_event.php

- HTTP trigger: GET `?status=` (raw). session_start().
- Branch `add`: POST title,type,category_event,tgl,tgl_sertifikat,jam_mulai,jam_selesai,tgl_mulai,tgl_tutup,jam_tutup,zoom_link,desc,certificate,location,desc_certificate,pemateri[],description[],nominal[]; FILES file,thumbnail. Uploads to `../../assets/img/upload/event/`. Transaction. `processInput()` on nominal.
  - SQLs:
    - `INSERT INTO \`event\` (id_user, title, type_event, \`type\`, tgl, tgl_sertifikat, \`certificate\`, \`location\`, desc_certificate, jam_mulai, jam_selesai, tgl_mulai, tgl_tutup, jam_tutup, zoom_link, \`url\`, \`file\`, thumbnail, \`desc\`, status, created_at) VALUES ('$_SESSION[id]', '$title', '$category_event','$type', '$tgl', $tgl_sertifikat, '$certificate', '$location', '$desc_certificate', '$jam_mulai', '$jam_selesai', $tgl_mulai, $tgl_tutup, $jam_tutup, '$zoom_link', '$uploadDir', '$fileNameNew', '$fileNameNew2', '$desc', '0', NOW())`
    - `INSERT INTO event_speaker (id_event, pemateri, status, created_at) VALUES('$lastId', '$pemateri[$x]', '0', NOW())` (loop)
    - `INSERT INTO event_detail (id_event, \`description\`, price, status, created_at) VALUES('$lastId', '$description[$x]', '$nominal[$x]', '0', NOW())` (loop)
  - Redirect `../../views/pages/website_event.php?message=success`; on catch echoes error.
- Branch `edit`: GET `?id=` (decrypted); POST publish + arrays id_pemateri[], pemateri[], id_detail[], description[], nominal[]; FILES file,thumbnail. Handles partial file upload, deletes old files via unlink. Optional `$_POST['idp']` deletes event_detail rows. Transaction.
  - SQLs: `SELECT \`file\`,thumbnail FROM event WHERE id='$id'`; `DELETE FROM event_detail WHERE id='$idp[$i]'` (loop); `UPDATE \`event\` SET title=..., ... WHERE id='$id'` (with optional `$columns`); `INSERT INTO event_speaker ...` / `UPDATE event_speaker SET pemateri=..., updated_at=NOW() WHERE id='$id_pemateri[$x]'`; `INSERT INTO event_detail ...` / `UPDATE event_detail SET ... WHERE id='$id_detail[$x]'`.
  - Redirect `?message=success|error`.
- Branch `delete`: Content-Type application/json. POST JSON `{id}`. Checks event_registrasi exists → "This event already has registrants!".
  - SQLs: `SELECT *FROM event_registrasi WHERE id_event='$id'`; `SELECT \`file\`,thumbnail FROM event WHERE id='$id'`; `DELETE a, b, c FROM event AS a LEFT JOIN event_detail AS b ON a.id=b.id_event LEFT JOIN event_speaker AS c ON a.id=c.id_event WHERE a.id='$id'`.
  - Unlinks files. Response JSON `{success:true/false, message}`: "Event successfully deleted" / "Event failed to be deleted!".

## library/configuration/crud_gallery.php

- HTTP trigger: GET `?kategori=` (raw).
- Branch `add`: POST `ordering`, `description`; FILES `file[]`. INSERT gallery then per-file INSERT file_gallery. Uploads to `../../assets/img/Gallery/{last_id}/` (chmod 0777).
  - SQLs: `INSERT INTO gallery (\`description\`, ordering, \`status\`, created_at) VALUES ('$description','$ordering', '1', NOW())`; `INSERT INTO file_gallery (id_gallery, file, status, created_at) VALUES ('$last_id', '$fileName[$z]', '0', NOW())`.
  - Redirect `../../views/pages/gallery.php?message=Success|Error`.
- Branch `edit`: GET `?id=` (decrypted); POST `ordering`,`description`; FILES `file[]`. If new files uploaded, deletes old files on disk + `DELETE FROM file_gallery WHERE id_gallery='$id'`, then inserts new. Updates gallery.
  - SQLs: `DELETE FROM file_gallery WHERE id_gallery='$id'`; `INSERT INTO file_gallery (id_gallery, file, status, created_at) VALUES ('$id', '$safeFileName', '0', NOW())`; `UPDATE gallery SET \`description\`='$description', ordering='$ordering', updated_at=NOW() WHERE id='$id'`.
- Branch `delete`: GET `?id=` (decrypted) — soft delete.
  - SQL: `UPDATE gallery SET status = 'hidden' WHERE id='$id'`.

## library/configuration/crud_kuisioner.php

- HTTP trigger: GET `?status=` (decrypted). Content-Type application/json (branches set header).
- Branch `add`: POST JSON `{title, id_event, sections[]}`. Transaction.
  - SQLs: `INSERT INTO form_kuisioner (title, id_event,status,created_at) VALUES ('$title', '$id_devent','0', NOW())`; `INSERT INTO form_sections (id_form, name, description, order_num,status,created_at) VALUES (...)`; `INSERT INTO form_questions (id_section, question_text, question_type, order_num, max_rating,status,created_at) VALUES (...)`; `INSERT INTO form_options (id_question, option_text, order_num,status,created_at) VALUES (...)`.
  - Response: `{success:true, message:"Questionnaire created successfully!"}` / `{success:false, message:"Error creating questionnaire!"}`. Copy also "Invalid data!", "No event selected!".
- Branch `edit`: POST JSON `{id_form, id_event, title, sections[]}`. Blocks edit if responses exist.
  - SQLs: `SELECT COUNT(*) as count FROM form_responses WHERE id_form = '$id_form'` → "The form already has responses from customers and cannot be edited!"; `UPDATE form_kuisioner SET id_event = '$id_event', title = '$title', updated_at = NOW() WHERE id = '$id_form'`; `DELETE fo, fq, fs FROM form_sections fs LEFT JOIN form_questions fq ON fs.id = fq.id_section LEFT JOIN form_options fo ON fq.id = fo.id_question WHERE fs.id_form = '$id_form'`; then re-INSERT sections/questions/options (status='1').
  - Response: "Questionnaire updated successfully!" / "Error: ...".
- Branch `isiForm`: GET `?id=` (decrypted); POST JSON `{answers}`. Validates email question exists; checks duplicate email. Transaction.
  - SQLs: `SELECT id FROM form_questions WHERE id_section IN (SELECT id FROM form_sections WHERE id_form = '$id_form') AND question_type = 'email' LIMIT 1` → "Email questions are not found in this form!"; `SELECT COUNT(*) as count FROM form_responses WHERE id_form = '$id_form' AND email = '$email_escaped'` → `{exist:true, message:"This email has already filled out this questionnaire!"}`; `SELECT id, question_type FROM form_questions WHERE id_section IN (...)`; `INSERT INTO form_responses (id_form, id_user, email, created_at) VALUES (...)`; `INSERT INTO form_response_answers (id_response, id_question, id_option) VALUES (...)` (checkboxes/multiple-choice/dropdown); `INSERT INTO form_response_answers (id_response, id_question, answer_text) VALUES (...)` (text/rating).
  - Response: `{success:true, message:"Your answer has been successfully sent!"}` / `{success:false, message:"Failed!"}`. Copy: "Invalid answer data!", "ID Form not found!", "Email is invalid or not found!".
- Branch `changeStatus`: POST JSON `{id, status}` (decrypted). Updates form + sections + questions status.
  - SQL: `UPDATE form_kuisioner fk LEFT JOIN form_sections fs ON fk.id = fs.id_form LEFT JOIN form_questions fq ON fs.id = fq.id_section SET fk.status = '$status', fk.updated_at = NOW(), fs.status = '$status', fs.updated_at = NOW(), fq.status = '$status', fq.updated_at = NOW() WHERE fk.id = '$id_form'`
  - Response: "Questionnaire Published!" / "Questionnaire Not Published!".

## library/configuration/crud_product.php

- HTTP trigger: GET `?kategori=` (raw).
- Branch `add`: POST `category` (decrypted), `product`, `shipped`, `ordering`, `description`; FILES `file[]`. Uploads to `../../assets/img/Product/{last_id}/`.
  - SQLs: `INSERT INTO product (id_category, product_name, shipped, \`description\`, ordering, \`status\`, created_at) VALUES ('$category', '$product', '$shipped','$description','$ordering', '1', NOW())`; `INSERT INTO file_product (id_product, file, status, created_at) VALUES ('$last_id', '$fileName[$z]', '0', NOW())`.
  - Redirect `../../views/pages/product.php?message=Success|Error`.
- Branch `edit`: GET `?id=` (decrypted); POST `category` (decrypted), `product`, `shipped`, `ordering`, `description`, `old_file_name`; FILES `file[]`. If new files: deletes disk files + `DELETE FROM file_product WHERE id_product='$id'`, then inserts.
  - SQLs: `DELETE FROM file_product WHERE id_product='$id'`; `INSERT INTO file_product (id_product, file, status, created_at) VALUES ('$id', '$safeFileName', '0', NOW())`; `UPDATE product SET id_category = '$category', product_name='$product', shipped='$shipped', \`description\`='$description', ordering='$ordering', updated_at=NOW() WHERE id='$id'`.
- Branch `delete`: GET `?id=` (decrypted) — soft delete.
  - SQL: `UPDATE product SET status = 'hidden' WHERE id='$id'`.

## library/configuration/crud_website.php

- HTTP trigger: GET `?kategori=` (raw).
- Branch `addGallery`: POST `description`; FILES `file`. MIME validation. Uploads to `../../assets/img/Website/Gallery/` with uniqid filename. Transaction.
  - SQL: `INSERT INTO website_gallery (\`description\`, \`url\`, \`file\`, created_at) VALUES ('$description', '$upload_dir', '$newFileName', NOW())`
  - Copy: "Format file tidak diizinkan. Hanya file gambar yang diperbolehkan.", "Gagal mengupload file!".
  - Redirect `../../views/pages/website_gallery.php?message=success|error&error=...`.
- Branch `addClients`: same pattern, dir `../../assets/img/Website/Clients/`.
  - SQL: `INSERT INTO website_clients (\`description\`, \`url\`, \`file\`, created_at) VALUES ('$description', '$upload_dir', '$newFileName', NOW())`
- Branch `deleteG`: GET `?id=` (raw, NOT decrypted!). SELECT then unlink, then DELETE.
  - SQLs: `SELECT * FROM website_gallery WHERE id='$id'`; `DELETE FROM website_gallery WHERE id = '$id'`.
- Branch `deleteC`: same for clients.
  - SQLs: `SELECT * FROM website_clients WHERE id='$id'`; `DELETE FROM website_clients WHERE id = '$id'`.

## library/configuration/import.php

- HTTP trigger: GET `?status=` (decrypted). `?id=` (decrypted) for both.
- Branch `zoom`: FILES `file` (xls/xlsx). PhpSpreadsheet. Reads col 3 (email) and col 6 (zoom). Updates event_registrasi.zoom_link per row.
  - SQL: `UPDATE event_registrasi SET zoom_link='$zoom', updated_at=NOW() WHERE email='$email' AND id_event='$id'`
  - Response JSON: `{success:true, message:"Import Success!"}` / `{success:false, message:...}`. Copy: "Id not found!.", "File not found!.", "Error when upload!.", "The file must be in .xls or .xlsx format!".
- Branch `participant`: FILES `file`. PhpSpreadsheet. Reads col 1 (user), col 2 (kap), col 3 (email). Cross-DB lookup: `SELECT * FROM dm_KAP WHERE kap_name='$kap'`; `SELECT a.*,b.phone FROM db_cpAuditra.users a LEFT JOIN \`$dataKAP[db_name]\`.personal_information b ON a.id=b.user_id WHERE a.name='$user' AND a.id_kap='$dataKAP[id]'`. Inserts event_registrasi + payment.
  - SQLs: `SELECT * FROM dm_KAP WHERE \`kap_name\`='$kap'`; `SELECT a.*,b.phone FROM db_cpAuditra.users a LEFT JOIN \`$dataKAP[db_name]\`.personal_information b ON a.id=b.user_id WHERE a.name='$user' AND a.id_kap='$dataKAP[id]'`; `INSERT INTO event_registrasi SET id_event='$id', id_user='$id_user', \`name\`='$user', kap_name='$kap', email='{$dataUser['email']}', no_wa='{$dataUser['phone']}', \`status\`='1', created_at=NOW()`; `INSERT INTO payment SET id_event='$id', id_user='$id_user', id_regis='$id_last', email='$dataUser[email]', nominal='0', \`status\`='1', created_at=NOW()`.
  - Transaction `begin_transaction`/`commit`/`rollback`.

## library/configuration/send_email.php

- HTTP trigger: POST fields `name`, `email`, `subject`, `message`. No auth/session check. Uses PHPMailer via `assets/plugins/phpspreadsheet/vendor/phpmailer`. SMTP host `link-asean.com:465` SSL, credentials hardcoded (username `admin@link-asean.com`, password hardcoded). Sends to `admin@herisacorp.com`.
- No SQL. Response JSON: `{success:true, message:"Message sent successfully."}` / `{success:false, message:"Message failed to send."}` or `Error: {$mail->ErrorInfo}`.
- Security: hardcoded SMTP password in source; no input validation; HTML injection in body (interpolates $name/$email/$subject/$message unescaped).

## library/configuration/company_setting.php

- HTTP trigger: POST `office_number`, `phone_number`, `email`, `address`, `instagram`, `tiktok`, `facebook`. No auth check.
- SQL: `INSERT INTO company (\`address\`, phone_office, phone, email, instagram, facebook, tiktok, \`status\`, created_at) VALUES ('$address', '$office_number', '$phone_number', '$email', '$instagram', '$facebook', '$tiktok', '0', NOW())`
- Redirect `../../views/pages/company.php?message=Success|Error`.

## library/function/data-address.php

- Function `getAllCity()`: `SELECT a.* FROM kabupaten a ORDER BY a.nama ASC`.

## library/function/data-banner.php

- Function `getAllBanner()`: `SELECT a.* FROM website_banner a ORDER BY a.created_at DESC`.

## library/function/data-category.php

- Functions: `get_category()` → `SELECT a.* FROM category a WHERE a.status = '1' ORDER BY a.category`; `get_Detailcategory($x)` → `SELECT a.* FROM category a WHERE a.id = '$x'`; `get_CountCategory()` → `SELECT COUNT(a.id) as total_id FROM category a WHERE a.status = '1'`.

## library/function/data-client.php

- Function `all_Company()`: `SELECT a.id,a.company_name,a.db_name FROM dm_Company a WHERE a.status=1`.

## library/function/data-gallery.php

- Functions: `get_gallery()` → `SELECT a.* FROM gallery a WHERE a.status = '1' ORDER BY a.\`ordering\` ASC`; `get_Detailgallery($x)` → `SELECT a.* FROM gallery a WHERE a.id = '$x'`; `get_DetailPhotogallery($x)` → `SELECT a.* FROM file_gallery a WHERE a.id_gallery = '$x' ORDER BY a.id asc`.

## library/function/data-product.php

- Functions: `get_product()` → `SELECT a.*,b.category FROM product a LEFT JOIN category b ON a.id_category=b.id WHERE a.status = '1' ORDER BY a.ordering ASC`; `get_productNew()` → same with `DATE(a.created_at) AS tanggal_saja` and `WHERE a.status = '1' AND a.created_at >= DATE_SUB(CURDATE(), INTERVAL 3 DAY)`; `get_Detailproduct($x)` → `SELECT a.*,b.category FROM product a LEFT JOIN category b ON a.id_category = b.id WHERE a.id = '$x'`; `get_DetailPhotoproduct($x)` → `SELECT a.* FROM file_product a WHERE a.id_product = '$x' ORDER BY a.id asc`; `get_CountProduct()` → `SELECT COUNT(a.id) as total_id FROM product a WHERE a.status = '1'`.

## library/fetch/fetch.php

- HTTP trigger: GET `?status=` (decrypted). POST/JSON varies.
- Branch `getPackageDetail`: POST `package` (decrypted). `SELECT *FROM dm_package WHERE id='$id'`. Returns `$data` (single row assoc) — note variable not JSON-encoded (script ends, echoes nothing for this branch; relies on... actually no echo). 
- Branch `statistik`: POST JSON `{id_event}`. Multiple SELECTs for chart data.
  - SQLs: `SELECT COUNT(DISTINCT CASE WHEN LOWER(a.company_name) LIKE 'company %' THEN SUBSTRING_INDEX(LOWER(a.company_name), ' ', 2) WHEN LOWER(a.company_name) LIKE 'kja %' THEN SUBSTRING_INDEX(LOWER(a.company_name), ' ', 2) ELSE SUBSTRING_INDEX(LOWER(a.company_name), ' ', 1) END) AS totalCompany, COUNT(a.id) AS totalUser FROM event_registrasi a WHERE a.id_event='$id_event' AND a.status='1'`; `SELECT SUM(a.nominal) AS totalPayment, SUM(CASE WHEN DATE(a.date_buy) = CURDATE() THEN a.nominal ELSE 0 END) AS totalToday FROM payment a WHERE a.id_event='$id_event' AND id_regis IS NOT NULL AND a.status='1'`; `SELECT DATE(date_buy) AS tanggal, SUM(nominal) AS totalNominal, COUNT(nominal) AS totalCount FROM payment WHERE id_event='$id_event' AND status='1' GROUP BY DATE(date_buy)`; `SELECT tgl_mulai, tgl_tutup FROM event WHERE id='$id_event'`.
  - Response JSON: `{summary, xAxis, yAxisSum, yAxisCount, event_regis, event_payment}` (shape varies: when id_event empty returns `{summary, xAxis:[], yAxis:[]}`).
- Branch `statistikAll`: no input. Aggregates all payments.
  - SQLs: `SELECT DATE(date_buy) AS tanggal, SUM(nominal) AS totalNominal, COUNT(*) AS totalCount FROM payment WHERE status = '1' GROUP BY DATE(date_buy) ORDER BY DATE(date_buy)`; `SELECT SUM(nominal) AS totalNominal FROM payment WHERE status = '1'`; `SELECT SUM(nominal) AS totalNominal FROM payment WHERE status = '0'`; `SELECT SUM(nominal) AS totalNominal FROM payment WHERE status = '-2'`.
  - Response: `{success, waiting, expired, xAxis, yAxisSum, yAxisCount}`.

## library/fetch/fetch_getUser.php

- HTTP trigger: GET `?id_user=` (raw). Content-Type application/json.
- SQL: `SELECT *FROM users WHERE id='$id_user'`.
- Response JSON: `{result: [...]}`.

## library/fetch/fetch_onlineUser.php

- HTTP trigger: GET `?status=` (raw assignment `if ($status = 'listUser')` — always truthy, bug), `?filterTime=` (now/today/Tweek/Tmonth), `?filterCompany=` (0 or id).
- SQL pattern per (time × company): `SELECT a.id,a.company_name,a.db_name FROM dm_Company a WHERE a.status=1` (or `WHERE a.id='$filterCompany' AND a.status=1`), then for each company db: `SELECT a.id, a.id_user, a.longtitude, a.altitude, a.ip, a.created_at, b.name, b.image, c.company_name, b.AdminIT FROM {db}.session a LEFT JOIN db_cpKonstruksi.users b ON b.id = a.id_user LEFT JOIN db_cpKonstruksi.dm_Company c ON c.id = b.id_company WHERE ...`. Time filters: `a.created_at >= NOW() - INTERVAL 10 MINUTE` (now), `>= CURDATE()` (today), `YEARWEEK(a.created_at,1)=YEARWEEK(CURDATE(),1)` (Tweek), `MONTH(...)=MONTH(CURDATE()) AND YEAR(...)=YEAR(CURDATE())` (Tmonth). Excludes AdminIT=1.
- Response JSON: array of user rows.

## library/fetch/fetch_userNull.php

- HTTP trigger: none (direct include). 
- SQL: `SELECT *FROM users WHERE id_company ='0' AND AdminIT IS NULL`.
- Response JSON: `{result: [...]}` (note: uses `$data[]` but echoes `$data` — undefined variable bug; should be `$result`).

## library/session/logout.php

- HTTP trigger: direct GET. session_start(); clears `session_username`/`session_password`; session_destroy(); expires cookies `cookie_username`, `cookie_password`. Redirect `../../index.php?message=logout`.

## library/session/message.php

- HTTP trigger: included by views; reads `$_GET['message']`.
- Renders Indonesian copy: "Harap Login Terlebih dahulu" (login), "Username atau Password anda tidak ditemukan" (error), "Mohon Maaf akun anda belum diaktif" (activate), "Mohon Maaf username tersebut sudah digunakan" (available), "Mohon Maaf email tersebut sudah digunakan" (available-email), "Mohon Maaf password tidak sama" (password), "Berhasil Logout" (logout), "Password berhasil diganti, silahkan login kembali" (success-change-password), "Username berhasil diganti, silahkan login kembali" (success-change-username), "Harap tunggu aktivasi akun oleh admin" (berhasil), "Foto profile berhasil diganti, silahkan login kembali" (success-change-picture).

## Anomalies / Security Notes

- SQL injection: nearly all statements string-interpolate unescaped/unparameterized input (`$id`, `$title`, `$category`, `$status`, `$filterCompany`, `$dm`/db name, etc.). `addslashes()` only partial. `isSQLInjection()` in mainconfig is a weak blocklist and bypassable; auth.php compares password to literal `'***'` (placeholder) — login likely broken/non-functional as shown.
- `crud_banner.php`/`crud_certificate.php`/`crud_event.php` use `$_GET['status']` raw (not decrypted) while others decrypt — inconsistent; some endpoints expect encrypted, some raw.
- `crud_certificate.php` delete reads `$_GET['file']` unused; filename derived from `$nama` (user input) → path traversal / overwrite risk.
- `crud_website.php` delete branches use raw `$_GET['id']` (not decrypted) — inconsistent with add.
- `fetch_onlineUser.php`: `if ($status = 'listUser')` is assignment, always true; `$_GET` access without isset; SQL built from `$dm` (db_name from DB) — injection if dm_Company compromised.
- `fetch_userNull.php`: echoes undefined `$data` (should be `$result`).
- `fetch.php` `getPackageDetail` branch produces no JSON output.
- `send_email.php`: hardcoded SMTP password; no CSRF/auth; HTML injection.
- `company_setting.php`, `send_email.php`: no auth/session check.
- `crud_anouncement.php`: no session_start() (depends on caller).
- `crud_event.php` edit: unlinks old files before transaction commit; if DB update fails, files already deleted.
- `crud_gallery.php`/`crud_product.php`: chmod 0777 dirs; no transaction; partial failures leave inconsistent state.
- `crud_kuisioner.php` edit: deletes old data then re-inserts; not idempotent on failure mid-way (transactional though).
- `crud_banner.php` INSERT stores `$uploadDir` (path) in `url` column and filename in `file`.

## SQL Statement Inventory (batch)

Total SQL statement occurrences: 107.

| # | File | Statement (verbatim-ish) | Type |
|---|------|------------------------|------|
| 1 | crud_anouncement | INSERT INTO anouncement (...) VALUES (...) | INSERT |
| 2 | crud_anouncement | DELETE FROM anouncement WHERE id = '$id' | DELETE |
| 3 | crud_banner | INSERT INTO website_banner (...) VALUES (...) | INSERT |
| 4 | crud_banner | SELECT url, file FROM website_banner WHERE id='$id' | SELECT |
| 5 | crud_banner | DELETE FROM website_banner WHERE id='$id' | DELETE |
| 6 | crud_category | INSERT INTO category (category, status, created_at) VALUES ('$category', '1', NOW()) | INSERT |
| 7 | crud_category | UPDATE category SET category = '$category', updated_at=NOW() WHERE id='$id' | UPDATE |
| 8 | crud_category | UPDATE category SET status = 'hidden' WHERE id='$id' | UPDATE (soft delete) |
| 9 | crud_certificate | INSERT INTO `dm_Certificate` (`name`, `file`, `status`, created_at) VALUES (...) | INSERT |
| 10 | crud_certificate | UPDATE dm_Certificate SET `name`=...,`file`=...,updated_at=NOW() WHERE id='$id' | UPDATE |
| 11 | crud_certificate | UPDATE `dm_Certificate` SET `status`='2' WHERE id='$id' | UPDATE (soft delete) |
| 12 | crud_event | INSERT INTO `event` (...) VALUES (...) | INSERT |
| 13 | crud_event | INSERT INTO event_speaker (...) VALUES(...) (add loop) | INSERT |
| 14 | crud_event | INSERT INTO event_detail (...) VALUES(...) (add loop) | INSERT |
| 15 | crud_event | SELECT `file`,thumbnail FROM event WHERE id='$id' (edit) | SELECT |
| 16 | crud_event | DELETE FROM event_detail WHERE id='$idp[$i]' | DELETE |
| 17 | crud_event | UPDATE `event` SET ... WHERE id='$id' | UPDATE |
| 18 | crud_event | INSERT INTO event_speaker (...) (edit) | INSERT |
| 19 | crud_event | UPDATE event_speaker SET pemateri=...,updated_at=NOW() WHERE id=... | UPDATE |
| 20 | crud_event | INSERT INTO event_detail (...) (edit) | INSERT |
| 21 | crud_event | UPDATE event_detail SET ... WHERE id=... | UPDATE |
| 22 | crud_event | SELECT *FROM event_registrasi WHERE id_event='$id' | SELECT |
| 23 | crud_event | SELECT `file`,thumbnail FROM event WHERE id='$id' (delete) | SELECT |
| 24 | crud_event | DELETE a,b,c FROM event AS a LEFT JOIN event_detail... WHERE a.id='$id' | DELETE (cascade) |
| 25 | crud_gallery | INSERT INTO gallery (...) VALUES (...) | INSERT |
| 26 | crud_gallery | INSERT INTO file_gallery (...) VALUES (...) | INSERT |
| 27 | crud_gallery | DELETE FROM file_gallery WHERE id_gallery='$id' | DELETE |
| 28 | crud_gallery | INSERT INTO file_gallery (...) VALUES (...) (edit) | INSERT |
| 29 | crud_gallery | UPDATE gallery SET `description`=...,ordering=...,updated_at=NOW() WHERE id='$id' | UPDATE |
| 30 | crud_gallery | UPDATE gallery SET status = 'hidden' WHERE id='$id' | UPDATE (soft delete) |
| 31 | crud_kuisioner | INSERT INTO form_kuisioner (...) VALUES (...) | INSERT |
| 32 | crud_kuisioner | INSERT INTO form_sections (...) VALUES (...) (add) | INSERT |
| 33 | crud_kuisioner | INSERT INTO form_questions (...) VALUES (...) (add) | INSERT |
| 34 | crud_kuisioner | INSERT INTO form_options (...) VALUES (...) (add) | INSERT |
| 35 | crud_kuisioner | SELECT COUNT(*) as count FROM form_responses WHERE id_form = '$id_form' | SELECT |
| 36 | crud_kuisioner | UPDATE form_kuisioner SET id_event=...,title=...,updated_at=NOW() WHERE id='$id_form' | UPDATE |
| 37 | crud_kuisioner | DELETE fo, fq, fs FROM form_sections fs LEFT JOIN ... WHERE fs.id_form='$id_form' | DELETE (cascade) |
| 38 | crud_kuisioner | INSERT INTO form_sections (...) VALUES (...) (edit) | INSERT |
| 39 | crud_kuisioner | INSERT INTO form_questions (...) VALUES (...) (edit) | INSERT |
| 40 | crud_kuisioner | INSERT INTO form_options (...) VALUES (...) (edit) | INSERT |
| 41 | crud_kuisioner | SELECT id FROM form_questions WHERE id_section IN (...) AND question_type='email' LIMIT 1 | SELECT |
| 42 | crud_kuisioner | SELECT COUNT(*) as count FROM form_responses WHERE id_form='$id_form' AND email='$email_escaped' | SELECT |
| 43 | crud_kuisioner | SELECT id, question_type FROM form_questions WHERE id_section IN (...) | SELECT |
| 44 | crud_kuisioner | INSERT INTO form_responses (id_form, id_user, email, created_at) VALUES (...) | INSERT |
| 45 | crud_kuisioner | INSERT INTO form_response_answers (id_response, id_question, id_option) VALUES (...) | INSERT |
| 46 | crud_kuisioner | INSERT INTO form_response_answers (id_response, id_question, answer_text) VALUES (...) | INSERT |
| 47 | crud_kuisioner | UPDATE form_kuisioner fk LEFT JOIN ... SET ... WHERE fk.id='$id_form' | UPDATE |
| 48 | crud_product | INSERT INTO product (...) VALUES (...) | INSERT |
| 49 | crud_product | INSERT INTO file_product (...) VALUES (...) (add) | INSERT |
| 50 | crud_product | DELETE FROM file_product WHERE id_product='$id' | DELETE |
| 51 | crud_product | INSERT INTO file_product (...) VALUES (...) (edit) | INSERT |
| 52 | crud_product | UPDATE product SET id_category=...,product_name=...,shipped=... WHERE id='$id' | UPDATE |
| 53 | crud_product | UPDATE product SET status = 'hidden' WHERE id='$id' | UPDATE (soft delete) |
| 54 | crud_website | INSERT INTO website_gallery (...) VALUES (...) | INSERT |
| 55 | crud_website | INSERT INTO website_clients (...) VALUES (...) | INSERT |
| 56 | crud_website | SELECT * FROM website_gallery WHERE id='$id' | SELECT |
| 57 | crud_website | DELETE FROM website_gallery WHERE id = '$id' | DELETE |
| 58 | crud_website | SELECT * FROM website_clients WHERE id='$id' | SELECT |
| 59 | crud_website | DELETE FROM website_clients WHERE id = '$id' | DELETE |
| 60 | import | UPDATE event_registrasi SET zoom_link='$zoom', updated_at=NOW() WHERE email='$email' AND id_event='$id' | UPDATE |
| 61 | import | SELECT * FROM dm_KAP WHERE `kap_name`='$kap' | SELECT |
| 62 | import | SELECT a.*,b.phone FROM db_cpAuditra.users a LEFT JOIN ... WHERE a.name='$user' AND a.id_kap='$dataKAP[id]' | SELECT |
| 63 | import | INSERT INTO event_registrasi SET ... | INSERT |
| 64 | import | INSERT INTO payment SET ... | INSERT |
| 65 | company_setting | INSERT INTO company (...) VALUES (...) | INSERT |
| 66 | data-address | SELECT a.* FROM kabupaten a ORDER BY a.nama ASC | SELECT |
| 67 | data-banner | SELECT a.* FROM website_banner a ORDER BY a.created_at DESC | SELECT |
| 68 | data-category | SELECT a.* FROM category a WHERE a.status = '1' ORDER BY a.category | SELECT |
| 69 | data-category | SELECT a.* FROM category a WHERE a.id = '$x' | SELECT |
| 70 | data-category | SELECT COUNT(a.id) as total_id FROM category a WHERE a.status = '1' | SELECT |
| 71 | data-client | SELECT a.id,a.company_name,a.db_name FROM dm_Company a WHERE a.status=1 | SELECT |
| 72 | data-gallery | SELECT a.* FROM gallery a WHERE a.status = '1' ORDER BY a.`ordering` ASC | SELECT |
| 73 | data-gallery | SELECT a.* FROM gallery a WHERE a.id = '$x' | SELECT |
| 74 | data-gallery | SELECT a.* FROM file_gallery a WHERE a.id_gallery = '$x' ORDER BY a.id asc | SELECT |
| 75 | data-product | SELECT a.*,b.category FROM product a LEFT JOIN category b ON a.id_category=b.id WHERE a.status = '1' ORDER BY a.ordering ASC | SELECT |
| 76 | data-product | SELECT a.*,DATE(a.created_at) AS tanggal_saja,b.category FROM product a LEFT JOIN category b ON a.id_category=b.id WHERE a.status = '1' AND a.created_at >= DATE_SUB(CURDATE(), INTERVAL 3 DAY) | SELECT |
| 77 | data-product | SELECT a.*,b.category FROM product a LEFT JOIN category b ON a.id_category = b.id WHERE a.id = '$x' | SELECT |
| 78 | data-product | SELECT a.* FROM file_product a WHERE a.id_product = '$x' ORDER BY a.id asc | SELECT |
| 79 | data-product | SELECT COUNT(a.id) as total_id FROM product a WHERE a.status = '1' | SELECT |
| 80 | fetch | SELECT *FROM dm_package WHERE id='$id' | SELECT |
| 81 | fetch | SELECT COUNT(DISTINCT CASE...) ... FROM event_registrasi a WHERE a.id_event='$id_event' AND a.status='1' | SELECT |
| 82 | fetch | SELECT SUM(a.nominal) AS totalPayment, SUM(CASE WHEN DATE(a.date_buy)=CURDATE() THEN a.nominal ELSE 0 END) AS totalToday FROM payment a WHERE a.id_event='$id_event' AND id_regis IS NOT NULL AND a.status='1' | SELECT |
| 83 | fetch | SELECT DATE(date_buy) AS tanggal, SUM(nominal) AS totalNominal, COUNT(nominal) AS totalCount FROM payment WHERE id_event='$id_event' AND status='1' GROUP BY DATE(date_buy) | SELECT |
| 84 | fetch | SELECT tgl_mulai, tgl_tutup FROM event WHERE id='$id_event' | SELECT |
| 85 | fetch | SELECT DATE(date_buy) AS tanggal, SUM(nominal) AS totalNominal, COUNT(*) AS totalCount FROM payment WHERE status = '1' GROUP BY DATE(date_buy) ORDER BY DATE(date_buy) | SELECT |
| 86 | fetch | SELECT SUM(nominal) AS totalNominal FROM payment WHERE status = '1' | SELECT |
| 87 | fetch | SELECT SUM(nominal) AS totalNominal FROM payment WHERE status = '0' | SELECT |
| 88 | fetch | SELECT SUM(nominal) AS totalNominal FROM payment WHERE status = '-2' | SELECT |
| 89 | fetch_getUser | SELECT *FROM users WHERE id='$id_user' | SELECT |
| 90-105 | fetch_onlineUser | 16 statements (dm_Company lookups + per-db session SELECTs across 4 time filters × 2 company branches) | SELECT |
| 106 | fetch_userNull | SELECT *FROM users WHERE id_company ='0' AND AdminIT IS NULL | SELECT |

Note: fetch_onlineUser count = 16 (4 time filters × (1 dm_Company lookup + 1 session SELECT) × ... actually 4 filters × 2 branches = 8 pairs = 16 statements). Adjusted numbering: rows 90-105 = 16 rows. Total = 106 + 1 (row 106) ... let me recount: rows 1-89 = 89 statements, rows 90-105 = 16 statements (90..105 inclusive = 16), row 106 = 1. Total = 89+16+1 = 106. Plus... let me verify: I listed up to #88 fetch, #89 fetch_getUser, #90-105 fetch_onlineUser (16), #106 fetch_userNull. Total = 89 + 16 + 1 = 106. 

I'll report sql_statements = 106. Actually let me recount the fetch_onlineUser: 4 time filters × 2 branches (all vs filter) = 8 company-lookups + 8 session selects = 16. Yes.

So total = 106. Let me set sql_statements=106.

function_count = 50 (as computed). Let me recount precisely once more:

crud_anouncement: 2 (add, delete)
crud_banner: 2
crud_category: 3
crud_certificate: 3
crud_event: 3
crud_gallery: 3
crud_kuisioner: 4
crud_product: 3
crud_website: 4
import: 2
send_email: 1
company_setting: 1
data-address: 1
data-banner: 1
data-category: 3
data-client: 1
data-gallery: 3
data-product: 5
fetch: 3
fetch_getUser: 1
fetch_onlineUser: 1
fetch_userNull: 1
logout: 1
message: 1

Sum: 2+2=4; +3=7; +3=10; +3=13; +3=16; +4=20; +3=23; +4=27; +2=29; +1=30; +1=31; +1=32; +1=33; +3=36; +1=37; +3=40; +5=45; +3=48; +1=49; +1=50; +1=51; +1=52; +1=53.

So 53. Let me report 53.

files_covered: list of 24 paths (relative). anomalies: list of strings. summary: short.

## Scope decision — modules NOT rebuilt (target tables absent from the live DB)

Verified with `information_schema` against `db_cpKonstruksi` (33 live tables).
The following legacy modules target tables that do not exist, and are dead code:

| Missing table | Legacy module | Verdict |
|---|---|---|
| `product`, `file_product` | views/pages/product.php, crud_product.php, data-product.php | drop (orphan, no nav entry, links to non-existent preview_product.php) |
| `gallery`, `file_gallery` | crud_gallery.php, data-gallery.php | drop |
| `category` | crud_category.php, data-category.php | drop |
| `company` | company_setting.php | drop |
| `dm_KAP` | kapuser.php, kapuser_preview.php, add_kapuser.php, crud_kapUser.php, fetch_userNull.php | drop (also calls undefined get_userAP()/get_AllKAP()) |

`kapuser_edit.php` does not exist and `kapuser.php`'s edit link is malformed
(`kapuser_edit.phpid=`). All dropped rather than rebuilt as non-functional code.
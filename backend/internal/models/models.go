package models

import (
	"time"
)

// User mirrors the legacy `users` table exactly.
type User struct {
	ID         int        `db:"id" json:"id"`
	Username   *string    `db:"username" json:"username"`
	Email      *string    `db:"email" json:"email"`
	Password   *string    `db:"password" json:"-"` // md5 hex, never sent to client
	Password2  *string    `db:"password2" json:"-"`
	Name       *string    `db:"name" json:"name"`
	Position   *string    `db:"position" json:"position"`
	Level      *string    `db:"level" json:"level"`
	Status     *int       `db:"status" json:"status"`
	Image      *string    `db:"image" json:"image"`
	Ttd        *string    `db:"ttd" json:"ttd"`
	Direktur   *int       `db:"direktur" json:"direktur"`
	IDCompany  *int       `db:"id_company" json:"id_company"`
	AdminIT    *int       `db:"AdminIT" json:"admin_it"`
	CreatedAt  *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  *time.Time `db:"updated_at" json:"updated_at"`
}

// Company mirrors `dm_Company`.
type Company struct {
	ID          int        `db:"id" json:"id"`
	CompanyName *string    `db:"company_name" json:"company_name"`
	Package     *string    `db:"package" json:"package"`
	DomainName  *string    `db:"domain_name" json:"domain_name"`
	IPPublic    *string    `db:"ip_public" json:"ip_public"`
	DBName      *string    `db:"db_name" json:"db_name"`
	Status      *int       `db:"status" json:"status"`
	CreatedAt   *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt   *time.Time `db:"updated_at" json:"updated_at"`

	// Joined from dm_package
	PackageName  *string  `db:"packageName" json:"package_name"`
	MaxAP        *float64 `db:"max_ap" json:"max_ap"`
	MaxAuditor   *float64 `db:"max_auditor" json:"max_auditor"`
	MaxStorage   *float64 `db:"max_storage" json:"max_storage"`
	// Additive quota sums (subqueries)
	AddAuditor   *float64 `db:"addAuditor" json:"add_auditor"`
	AddStorage   *float64 `db:"addStorage" json:"add_storage"`
	AddSubtantive *float64 `db:"addSubtantive" json:"add_subtantive"`
	AddSupport   *float64 `db:"addSupport" json:"add_support"`
}

// Package mirrors `dm_package`.
type Package struct {
	ID         int        `db:"id" json:"id"`
	Name       *string    `db:"name" json:"name"`
	MaxAP      *float64   `db:"max_ap" json:"max_ap"`
	MaxAuditor *float64   `db:"max_auditor" json:"max_auditor"`
	MaxStorage *float64   `db:"max_storage" json:"max_storage"`
	Price      *float64   `db:"price" json:"price"`
	Status     *int       `db:"status" json:"status"`
	CreatedAt  *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  *time.Time `db:"updated_at" json:"updated_at"`
}

// PackageAdditional mirrors `dm_packageAdditional`.
type PackageAdditional struct {
	ID        int        `db:"id" json:"id"`
	Name      *string    `db:"name" json:"name"`
	Duration  *string    `db:"duration" json:"duration"`
	Price     *float64   `db:"price" json:"price"`
	Status    *int       `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// CompanyDetail mirrors `dm_CompanyDetail`.
type CompanyDetail struct {
	ID           int        `db:"id" json:"id"`
	IDCompany    *string    `db:"id_company" json:"id_company"`
	IDAdditional *string    `db:"id_additional" json:"id_additional"`
	Qty          *float64   `db:"qty" json:"qty"`
	Status       *int       `db:"status" json:"status"`
	CreatedAt    *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt    *time.Time `db:"updated_at" json:"updated_at"`
}

// Certificate mirrors `dm_Certificate`.
type Certificate struct {
	ID        int        `db:"id" json:"id"`
	Name      *string    `db:"name" json:"name"`
	File      *string    `db:"file" json:"file"`
	Status    *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// Announcement mirrors `anouncement`.
type Announcement struct {
	ID        int        `db:"id" json:"id"`
	IDKap     *int       `db:"id_kap" json:"id_kap"`
	IDUser    *int       `db:"id_user" json:"id_user"`
	Title     *string    `db:"title" json:"title"`
	Type      *string    `db:"type" json:"type"`
	Content   *string    `db:"content" json:"content"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	Name      *string    `db:"name" json:"name"` // joined users.name
}

// Event mirrors `event`.
type Event struct {
	ID            int        `db:"id" json:"id"`
	IDUser        *string    `db:"id_user" json:"id_user"`
	TypeEvent     *string    `db:"type_event" json:"type_event"`
	Title         *string    `db:"title" json:"title"`
	Type          *string    `db:"type" json:"type"`
	Tgl           *string    `db:"tgl" json:"tgl"`
	TglSertifikat *string    `db:"tgl_sertifikat" json:"tgl_sertifikat"`
	Certificate   *string    `db:"certificate" json:"certificate"`
	Location      *string    `db:"location" json:"location"`
	DescCertificate *string  `db:"desc_certificate" json:"desc_certificate"`
	JamMulai      *string    `db:"jam_mulai" json:"jam_mulai"`
	JamSelesai    *string    `db:"jam_selesai" json:"jam_selesai"`
	TglMulai      *string    `db:"tgl_mulai" json:"tgl_mulai"`
	TglTutup      *string    `db:"tgl_tutup" json:"tgl_tutup"`
	JamTutup      *string    `db:"jam_tutup" json:"jam_tutup"`
	ZoomLink      *string    `db:"zoom_link" json:"zoom_link"`
	URL           *string    `db:"url" json:"url"`
	File          *string    `db:"file" json:"file"`
	Thumbnail     *string    `db:"thumbnail" json:"thumbnail"`
	Desc          *string    `db:"desc" json:"desc"`
	Status        *string    `db:"status" json:"status"`
	CreatedAt     *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt     *time.Time `db:"updated_at" json:"updated_at"`
}

// EventDetail mirrors `event_detail`.
type EventDetail struct {
	ID          int        `db:"id" json:"id"`
	IDEvent     *string    `db:"id_event" json:"id_event"`
	Description *string    `db:"description" json:"description"`
	Price       *float64   `db:"price" json:"price"`
	Status      *string    `db:"status" json:"status"`
	CreatedAt   *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt   *time.Time `db:"updated_at" json:"updated_at"`
}

// EventSpeaker mirrors `event_speaker`.
type EventSpeaker struct {
	ID        int        `db:"id" json:"id"`
	IDEvent   *string    `db:"id_event" json:"id_event"`
	Pemateri  *string    `db:"pemateri" json:"pemateri"`
	Status    *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// EventRegistrasi mirrors `event_registrasi`.
type EventRegistrasi struct {
	ID       int        `db:"id" json:"id"`
	IDEvent  *string    `db:"id_event" json:"id_event"`
	IDUser   *string    `db:"id_user" json:"id_user"`
	Name     *string    `db:"name" json:"name"`
	KapName  *string    `db:"kap_name" json:"kap_name"`
	Email    *string    `db:"email" json:"email"`
	NoWA     *string    `db:"no_wa" json:"no_wa"`
	ZoomLink *string    `db:"zoom_link" json:"zoom_link"`
	Status   *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// Ticket mirrors `ticket`.
type Ticket struct {
	ID            int        `db:"id" json:"id"`
	IDKap         *string    `db:"id_kap" json:"id_kap"`
	IDUser        *string    `db:"id_user" json:"id_user"`
	IDPic         *string    `db:"id_pic" json:"id_pic"`
	Type          *string    `db:"type" json:"type"`
	TicketNumber  *string    `db:"ticket_number" json:"ticket_number"`
	Title         *string    `db:"title" json:"title"`
	Detail        *string    `db:"detail" json:"detail"`
	Deskripsi     *string    `db:"deskripsi" json:"deskripsi"`
	Priority      *string    `db:"priority" json:"priority"`
	Status        *string    `db:"status" json:"status"`
	CreatedAt     *time.Time `db:"created_at" json:"created_at"`

	// Joined
	NameUser      *string `db:"name_user" json:"name_user"`
	NameCompany   *string `db:"name_company" json:"name_company"`
	NamePic       *string `db:"name_pic" json:"name_pic"`
}

// TicketComment mirrors `ticket_comments`.
type TicketComment struct {
	ID        int        `db:"id" json:"id"`
	IDTicket  *string    `db:"id_ticket" json:"id_ticket"`
	IDUser    *string    `db:"id_user" json:"id_user"`
	Comment   *string    `db:"comment" json:"comment"`
	Status    *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`

	NameUser  *string `db:"nameUser" json:"name_user"`
	Image     *string `db:"pp" json:"image"`
	IDKap     *string `db:"id_kap" json:"id_kap"`
}

// TicketFile mirrors `ticket_file`.
type TicketFile struct {
	ID        int        `db:"id" json:"id"`
	IDReport  *string    `db:"id_report" json:"id_report"`
	Filename  *string    `db:"filename" json:"filename"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
}

// TicketLog mirrors `ticket_log`.
type TicketLog struct {
	ID        int        `db:"id" json:"id"`
	IDTicket  *string    `db:"id_ticket" json:"id_ticket"`
	IDUser    *string    `db:"id_user" json:"id_user"`
	Type      *string    `db:"type" json:"type"`
	Note      *string    `db:"note" json:"note"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
}

// Payment mirrors `payment`.
type Payment struct {
	ID       int        `db:"id" json:"id"`
	IDUser   *int       `db:"id_user" json:"id_user"`
	IDRegis  *string    `db:"id_regis" json:"id_regis"`
	Email    *string    `db:"email" json:"email"`
	IDAP     *string    `db:"id_ap" json:"id_ap"`
	IDTrx    *int64     `db:"id_trx" json:"id_trx"`
	IDEvent  *string    `db:"id_event" json:"id_event"`
	URL      *string    `db:"url" json:"url"`
	NoRef    *string    `db:"noref" json:"noref"`
	DateBuy  *string    `db:"date_buy" json:"date_buy"`
	Month    *string    `db:"month" json:"month"`
	ExpSubs  *string    `db:"exp_subs" json:"exp_subs"`
	Nominal  *string    `db:"nominal" json:"nominal"`
	Fee      *string    `db:"fee" json:"fee"`
	Method   *string    `db:"method" json:"method"`
	Bank     *string    `db:"bank" json:"bank"`
	VA       *string    `db:"va" json:"va"`
	Status   *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// WebsiteBanner mirrors `website_banner`.
type WebsiteBanner struct {
	ID        int        `db:"id" json:"id"`
	Title     *string    `db:"title" json:"title"`
	StartDate *string    `db:"start_date" json:"start_date"`
	EndDate   *string    `db:"end_date" json:"end_date"`
	URL       *string    `db:"url" json:"url"`
	File      *string    `db:"file" json:"file"`
	Status    *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// WebsiteClient mirrors `website_clients`.
type WebsiteClient struct {
	ID          int        `db:"id" json:"id"`
	URL         *string    `db:"url" json:"url"`
	File        *string    `db:"file" json:"file"`
	Description *string    `db:"description" json:"description"`
	CreatedAt   *time.Time `db:"created_at" json:"created_at"`
}

// WebsiteGallery mirrors `website_gallery`.
type WebsiteGallery struct {
	ID          int        `db:"id" json:"id"`
	URL         *string    `db:"url" json:"url"`
	File        *string    `db:"file" json:"file"`
	Description *string    `db:"description" json:"description"`
	CreatedAt   *time.Time `db:"created_at" json:"created_at"`
}

// FormKuisioner mirrors `form_kuisioner`.
type FormKuisioner struct {
	ID        int        `db:"id" json:"id"`
	Title     *string    `db:"title" json:"title"`
	IDEvent   *string    `db:"id_event" json:"id_event"`
	Status    *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// FormSection mirrors `form_sections`.
type FormSection struct {
	ID          int        `db:"id" json:"id"`
	IDForm      *string    `db:"id_form" json:"id_form"`
	Name        *string    `db:"name" json:"name"`
	Description *string    `db:"description" json:"description"`
	OrderNum    *float64   `db:"order_num" json:"order_num"`
	Status      *string    `db:"status" json:"status"`
	CreatedAt   *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt   *time.Time `db:"updated_at" json:"updated_at"`
}

// FormQuestion mirrors `form_questions`.
type FormQuestion struct {
	ID           int        `db:"id" json:"id"`
	IDSection    *string    `db:"id_section" json:"id_section"`
	QuestionText  *string    `db:"question_text" json:"question_text"`
	QuestionType  *string    `db:"question_type" json:"question_type"`
	OrderNum     *float64   `db:"order_num" json:"order_num"`
	MaxRating    *float64   `db:"max_rating" json:"max_rating"`
	Status       *string    `db:"status" json:"status"`
	CreatedAt    *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt    *time.Time `db:"updated_at" json:"updated_at"`
}

// FormOption mirrors `form_options`.
type FormOption struct {
	ID         int        `db:"id" json:"id"`
	IDQuestion *string    `db:"id_question" json:"id_question"`
	OptionText *string    `db:"option_text" json:"option_text"`
	OrderNum   *float64   `db:"order_num" json:"order_num"`
	Status     *string    `db:"status" json:"status"`
	CreatedAt  *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  *time.Time `db:"updated_at" json:"updated_at"`
}

// FormResponse mirrors `form_responses`.
type FormResponse struct {
	ID        int        `db:"id" json:"id"`
	IDForm    *int       `db:"id_form" json:"id_form"`
	IDUser    *int       `db:"id_user" json:"id_user"`
	Email     *string    `db:"email" json:"email"`
	Status    *string    `db:"status" json:"status"`
	CreatedAt *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt *time.Time `db:"updated_at" json:"updated_at"`
}

// FormResponseAnswer mirrors `form_response_answers`.
type FormResponseAnswer struct {
	ID         int        `db:"id" json:"id"`
	IDResponse *int       `db:"id_response" json:"id_response"`
	IDQuestion *int       `db:"id_question" json:"id_question"`
	IDOption   *int       `db:"id_option" json:"id_option"`
	AnswerText *string    `db:"answer_text" json:"answer_text"`
	Status     *string    `db:"status" json:"status"`
	CreatedAt  *time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  *time.Time `db:"updated_at" json:"updated_at"`
}

// AuditLog is the additive admin audit trail.
type AuditLog struct {
	ID         int64      `db:"id" json:"id"`
	ActorID    *int64     `db:"actor_id" json:"actor_id"`
	ActorLevel *string    `db:"actor_level" json:"actor_level"`
	Action     string     `db:"action" json:"action"`
	Entity     *string    `db:"entity" json:"entity"`
	EntityID   *string    `db:"entity_id" json:"entity_id"`
	BeforeJSON *string    `db:"before_json" json:"before_json"`
	AfterJSON  *string    `db:"after_json" json:"after_json"`
	IP         *string    `db:"ip" json:"ip"`
	CreatedAt  *time.Time `db:"created_at" json:"created_at"`
}

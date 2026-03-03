-- Adminer 5.4.1 PostgreSQL 17.7 dump

DROP TABLE IF EXISTS "academic_records";
DROP SEQUENCE IF EXISTS academic_records_id_seq;
CREATE SEQUENCE academic_records_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."academic_records" (
    "id" integer DEFAULT nextval('academic_records_id_seq') NOT NULL,
    "user_id" integer,
    "semester" character varying(10),
    "gpa" numeric(3,2),
    "credits_earned" integer,
    "status" character varying(20) DEFAULT 'enrolled',
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "academic_records_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);


DROP TABLE IF EXISTS "audit_logs";
DROP SEQUENCE IF EXISTS audit_logs_id_seq;
CREATE SEQUENCE audit_logs_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."audit_logs" (
    "id" integer DEFAULT nextval('audit_logs_id_seq') NOT NULL,
    "user_id" integer,
    "action" character varying(255),
    "details" text,
    "timestamp" timestamp DEFAULT CURRENT_TIMESTAMP,
    "category" character varying(50) DEFAULT 'general',
    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE INDEX idx_audit_logs_timestamp ON public.audit_logs USING btree ("timestamp" DESC);

INSERT INTO "audit_logs" ("id", "user_id", "action", "details", "timestamp", "category") VALUES
(4,	3,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 02:43:56.835996',	'AUTH'),
(5,	3,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 02:45:00.903337',	'AUTH'),
(6,	3,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 02:53:50.043829',	'AUTH'),
(7,	3,	'ADMIN_USER_UPDATE',	'Admin updated user ID 2. Fields: id, username, email, role_id, role_name, department_id, department_name, profile_image_url, created_at, password',	'2026-02-27 02:53:59.711038',	'ADMIN'),
(8,	2,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 02:54:13.299991',	'AUTH'),
(9,	2,	'ADMIN_USER_UPDATE',	'Admin updated user ID 2. Fields: id, username, email, role_id, role_name, department_id, department_name, profile_image_url, created_at',	'2026-02-27 02:55:28.759',	'ADMIN'),
(10,	3,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 03:01:51.253423',	'AUTH'),
(11,	3,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 03:15:41.385322',	'AUTH'),
(12,	2,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 03:22:44.894334',	'AUTH'),
(13,	3,	'CREATE_POST',	'Post created: ทดสอบระบบสั่งงาน',	'2026-02-27 04:49:58.288935',	'POST'),
(14,	2,	'USER_LOGIN',	'User logged in from ::1',	'2026-02-27 04:57:02.274613',	'AUTH');

DROP TABLE IF EXISTS "chat_rooms";
DROP SEQUENCE IF EXISTS chat_rooms_id_seq;
CREATE SEQUENCE chat_rooms_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."chat_rooms" (
    "id" integer DEFAULT nextval('chat_rooms_id_seq') NOT NULL,
    "name" character varying(100),
    "type" character varying(20) NOT NULL,
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "chat_rooms_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

INSERT INTO "chat_rooms" ("id", "name", "type", "created_at") VALUES
(1,	'College Global Chat',	'college',	'2026-02-15 05:50:34.587543'),
(2,	'Dept: IT',	'department',	'2026-02-15 05:50:34.619141'),
(3,	'Dept: Engineering',	'department',	'2026-02-27 02:55:33.436755'),
(4,	'Private: 2-3',	'private',	'2026-02-27 03:00:50.972647'),
(5,	'Private: 3-1',	'private',	'2026-02-27 03:16:18.416427'),
(6,	'Private: 3-1',	'private',	'2026-02-27 03:16:18.413437');

DROP TABLE IF EXISTS "departments";
DROP SEQUENCE IF EXISTS departments_id_seq;
CREATE SEQUENCE departments_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."departments" (
    "id" integer DEFAULT nextval('departments_id_seq') NOT NULL,
    "name" character varying(100) NOT NULL,
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE UNIQUE INDEX departments_name_key ON public.departments USING btree (name);

INSERT INTO "departments" ("id", "name", "created_at") VALUES
(1,	'IT',	'2026-01-18 03:51:27.38646'),
(2,	'Engineering',	'2026-02-26 14:50:51.208322'),
(3,	'Science',	'2026-02-26 14:50:51.208322'),
(4,	'Arts',	'2026-02-26 14:50:51.208322');

DROP TABLE IF EXISTS "interests";
DROP SEQUENCE IF EXISTS interests_id_seq;
CREATE SEQUENCE interests_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."interests" (
    "id" integer DEFAULT nextval('interests_id_seq') NOT NULL,
    "name" character varying(50) NOT NULL,
    CONSTRAINT "interests_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE UNIQUE INDEX interests_name_key ON public.interests USING btree (name);


DROP TABLE IF EXISTS "messages";
DROP SEQUENCE IF EXISTS messages_id_seq;
CREATE SEQUENCE messages_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."messages" (
    "id" integer DEFAULT nextval('messages_id_seq') NOT NULL,
    "room_id" integer,
    "sender_id" integer,
    "content" text NOT NULL,
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "media_url" text,
    "media_type" character varying(20),
    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE INDEX idx_messages_room_at ON public.messages USING btree (room_id, created_at DESC);

INSERT INTO "messages" ("id", "room_id", "sender_id", "content", "created_at", "media_url", "media_type") VALUES
(1,	4,	3,	'test',	'2026-02-27 03:13:34.288403',	NULL,	NULL),
(2,	4,	3,	'test',	'2026-02-27 03:13:34.287749',	NULL,	NULL),
(3,	5,	3,	'Test message',	'2026-02-27 03:16:37.524183',	NULL,	NULL),
(4,	6,	3,	'Second test message',	'2026-02-27 03:18:22.289197',	NULL,	NULL),
(5,	4,	2,	'test ระบบ',	'2026-02-27 03:22:24.815313',	NULL,	NULL);

DROP TABLE IF EXISTS "notifications";
DROP SEQUENCE IF EXISTS notifications_id_seq;
CREATE SEQUENCE notifications_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."notifications" (
    "id" integer DEFAULT nextval('notifications_id_seq') NOT NULL,
    "user_id" integer,
    "title" character varying(100),
    "message" text,
    "is_read" boolean DEFAULT false,
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "type" character varying(50) DEFAULT 'general',
    "related_id" integer,
    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE INDEX idx_notifications_user_unread ON public.notifications USING btree (user_id) WHERE (is_read = false);

INSERT INTO "notifications" ("id", "user_id", "title", "message", "is_read", "created_at", "type", "related_id") VALUES
(1,	2,	'New Message',	'test',	'0',	'2026-02-27 03:13:34.308786',	'CHAT',	4),
(2,	2,	'New Message',	'test',	'0',	'2026-02-27 03:13:34.308987',	'CHAT',	4),
(3,	1,	'New Message',	'Test message',	'0',	'2026-02-27 03:16:37.638874',	'CHAT',	5),
(4,	1,	'New Message',	'Second test message',	'0',	'2026-02-27 03:18:22.362822',	'CHAT',	6),
(5,	3,	'New Message',	'test ระบบ',	'1',	'2026-02-27 03:22:24.823915',	'CHAT',	4);

DROP TABLE IF EXISTS "posts";
DROP SEQUENCE IF EXISTS posts_id_seq;
CREATE SEQUENCE posts_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."posts" (
    "id" integer DEFAULT nextval('posts_id_seq') NOT NULL,
    "author_id" integer,
    "title" character varying(255) NOT NULL,
    "content" text NOT NULL,
    "post_type" character varying(20) DEFAULT 'general',
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "department_id" integer,
    "visibility" character varying(20) DEFAULT 'public',
    "media_url" text,
    "media_type" character varying(20),
    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE INDEX idx_posts_created_at ON public.posts USING btree (created_at DESC);

CREATE INDEX idx_posts_type ON public.posts USING btree (post_type);

INSERT INTO "posts" ("id", "author_id", "title", "content", "post_type", "created_at", "updated_at", "department_id", "visibility", "media_url", "media_type") VALUES
(1,	1,	'ทดสอบ Post',	'สวัสดีครับ นี่คือโพสต์แรกของผมบน Academic Connect!',	'ทุกคน',	'2026-01-18 07:33:47.213739',	'2026-01-18 07:33:47.213739',	NULL,	'public',	NULL,	NULL),
(2,	2,	'Academic Update',	'ทดสอบระบบ Post 20.47',	'ทุกคน',	'2026-02-26 13:47:51.263886',	'2026-02-26 13:47:51.263886',	NULL,	'public',	NULL,	NULL),
(3,	3,	'ทดสอบระบบสั่งงาน',	'11.49',	'general',	'2026-02-27 04:49:58.266565',	'2026-02-27 04:49:58.266565',	NULL,	'public',	NULL,	NULL);

DROP TABLE IF EXISTS "reports";
DROP SEQUENCE IF EXISTS reports_id_seq;
CREATE SEQUENCE reports_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."reports" (
    "id" integer DEFAULT nextval('reports_id_seq') NOT NULL,
    "reporter_id" integer,
    "target_post_id" integer,
    "reason" text,
    "status" character varying(20) DEFAULT 'pending',
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE INDEX idx_reports_status ON public.reports USING btree (status);


DROP TABLE IF EXISTS "roles";
DROP SEQUENCE IF EXISTS roles_id_seq;
CREATE SEQUENCE roles_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."roles" (
    "id" integer DEFAULT nextval('roles_id_seq') NOT NULL,
    "role_name" character varying(50) NOT NULL,
    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE UNIQUE INDEX roles_role_name_key ON public.roles USING btree (role_name);

INSERT INTO "roles" ("id", "role_name") VALUES
(1,	'student'),
(2,	'teacher'),
(3,	'admin'),
(4,	'Student'),
(5,	'Teacher'),
(6,	'Admin');

DROP TABLE IF EXISTS "room_members";
CREATE TABLE "public"."room_members" (
    "room_id" integer NOT NULL,
    "user_id" integer NOT NULL,
    "joined_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "status" character varying(20) DEFAULT 'active',
    CONSTRAINT "room_members_pkey" PRIMARY KEY ("room_id", "user_id")
)
WITH (oids = false);

CREATE INDEX idx_room_members_user ON public.room_members USING btree (user_id);

INSERT INTO "room_members" ("room_id", "user_id", "joined_at", "status") VALUES
(1,	2,	'2026-02-15 05:50:34.606079',	'active'),
(2,	2,	'2026-02-15 05:50:34.641178',	'active'),
(3,	2,	'2026-02-27 02:55:33.442182',	'active'),
(4,	2,	'2026-02-27 03:00:50.975622',	'active'),
(4,	3,	'2026-02-27 03:00:50.97826',	'active'),
(1,	3,	'2026-02-27 03:01:56.129245',	'active'),
(3,	3,	'2026-02-27 03:01:56.138931',	'active'),
(5,	3,	'2026-02-27 03:16:18.481919',	'active'),
(6,	3,	'2026-02-27 03:16:18.483226',	'active'),
(6,	1,	'2026-02-27 03:16:18.526372',	'active'),
(5,	1,	'2026-02-27 03:16:18.593597',	'active');

DROP TABLE IF EXISTS "user_interests";
CREATE TABLE "public"."user_interests" (
    "user_id" integer NOT NULL,
    "interest_id" integer NOT NULL,
    CONSTRAINT "user_interests_pkey" PRIMARY KEY ("user_id", "interest_id")
)
WITH (oids = false);

CREATE INDEX idx_user_interests_user ON public.user_interests USING btree (user_id);


DROP TABLE IF EXISTS "users";
DROP SEQUENCE IF EXISTS users_id_seq;
CREATE SEQUENCE users_id_seq INCREMENT 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1;

CREATE TABLE "public"."users" (
    "id" integer DEFAULT nextval('users_id_seq') NOT NULL,
    "username" character varying(50) NOT NULL,
    "password_hash" text NOT NULL,
    "email" character varying(100) NOT NULL,
    "department_id" integer,
    "role_id" integer,
    "is_mfa_enabled" boolean DEFAULT false,
    "profile_image_url" text,
    "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "last_login" timestamp,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
)
WITH (oids = false);

CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username);

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);

CREATE INDEX idx_users_username ON public.users USING btree (username);

CREATE INDEX idx_users_department ON public.users USING btree (department_id);

INSERT INTO "users" ("id", "username", "password_hash", "email", "department_id", "role_id", "is_mfa_enabled", "profile_image_url", "created_at", "last_login") VALUES
(1,	'tester01',	'\\\.GR5S40VzD9.jpZ7h.6fDy91f22jjDwxU/CRDii9xTy',	'test@mail.com',	1,	1,	'0',	NULL,	'2026-01-18 04:16:19.960509',	'2026-01-18 04:23:11.406972'),
(3,	'somchai',	'$2b$10$T2aUrGSttAcHuPBWkAdh9uYWDbsEvqu0Q2DS8AVZLuswUh45ytasa',	'somchai@test.com',	2,	3,	'0',	NULL,	'2026-02-01 05:42:36.813797',	'2026-02-27 03:15:41.359509'),
(2,	'Chatchawan',	'$2b$10$vIQJemF0wxr9R6vhHjyejeOFMB7qMsUphtNOrpdZf8IQCoCcQf/Vq',	'bosstpsby17@gmail.com',	2,	3,	'0',	'/uploads/profileImage/avatar-2-1769931229203-565121621.jpg',	'2026-02-01 03:09:27.973159',	'2026-02-27 04:57:02.268146'),
(5,	'testuser',	'\\\.GR5S40VzD9.jpZ7h.6fDy91f22jjDwxU/CRDii9xTy',	'test@example.com',	NULL,	1,	'0',	NULL,	'2026-02-27 02:28:17.686134',	NULL);

ALTER TABLE ONLY "public"."academic_records" ADD CONSTRAINT "academic_records_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE NOT DEFERRABLE;

ALTER TABLE ONLY "public"."audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) NOT DEFERRABLE;

ALTER TABLE ONLY "public"."messages" ADD CONSTRAINT "messages_room_id_fkey" FOREIGN KEY (room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE NOT DEFERRABLE;
ALTER TABLE ONLY "public"."messages" ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL NOT DEFERRABLE;

ALTER TABLE ONLY "public"."notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE NOT DEFERRABLE;

ALTER TABLE ONLY "public"."posts" ADD CONSTRAINT "posts_author_id_fkey" FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE NOT DEFERRABLE;
ALTER TABLE ONLY "public"."posts" ADD CONSTRAINT "posts_department_id_fkey" FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL NOT DEFERRABLE;

ALTER TABLE ONLY "public"."reports" ADD CONSTRAINT "reports_reporter_id_fkey" FOREIGN KEY (reporter_id) REFERENCES users(id) NOT DEFERRABLE;
ALTER TABLE ONLY "public"."reports" ADD CONSTRAINT "reports_target_post_id_fkey" FOREIGN KEY (target_post_id) REFERENCES posts(id) ON DELETE CASCADE NOT DEFERRABLE;

ALTER TABLE ONLY "public"."room_members" ADD CONSTRAINT "room_members_room_id_fkey" FOREIGN KEY (room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE NOT DEFERRABLE;
ALTER TABLE ONLY "public"."room_members" ADD CONSTRAINT "room_members_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE NOT DEFERRABLE;

ALTER TABLE ONLY "public"."user_interests" ADD CONSTRAINT "user_interests_interest_id_fkey" FOREIGN KEY (interest_id) REFERENCES interests(id) ON DELETE CASCADE NOT DEFERRABLE;
ALTER TABLE ONLY "public"."user_interests" ADD CONSTRAINT "user_interests_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE NOT DEFERRABLE;

ALTER TABLE ONLY "public"."users" ADD CONSTRAINT "users_department_id_fkey" FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL NOT DEFERRABLE;
ALTER TABLE ONLY "public"."users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY (role_id) REFERENCES roles(id) NOT DEFERRABLE;

-- 2026-02-27 06:55:38 UTC

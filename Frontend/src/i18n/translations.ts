export const translations = {
    en: {
        nav: {
            feed: "Feed",
            departments: "Departments",
            history: "Activity History",
            profile: "Profile",
            admin: "Admin Panel",
            chat: "Chat",
            stats: "Statistics"
        },
        sidebar: {
            active_node: "Current User",
            protocol_status: "Status: Online",
            logout: "Logout"
        },
        feed: {
            input_headline: "Create Post",
            transmission_headline: "What's on your mind...",
            placeholder: (name: string) => `Hello ${name}, what would you like to share?`,
            global_registry: "Everyone",
            restricted_sector: "Department Only",
            sync_node: "Post",
            protocol_feed: "Latest Feed",
            ago: "ago",
            access: "Access",
            rel_efficiency: "Efficiency"
        },
        chat: {
            waiting: "Start chatting...",
            initial_line: "Connection established. Ready to send messages.",
            input_placeholder: "Type your message here...",
            send: "Send"
        },
        profile: {
            broadcast: "View Public Profile",
            active_domains: "Active Departments",
            institutional_sectors: "Departments",
            registry_empty: "No Data"
        },
        auth: {
            login_title: "Sign In",
            login_subtitle: "Sign in to SSP Community to chat and stay updated at Samut Prakan Technical College.",
            email_label: "Email Address",
            email_placeholder: "example@ssp.ac.th",
            password_label: "Password",
            password_placeholder: "••••••••",
            login_button: "Sign In",
            register_prompt: "Don't have an account?",
            register_link: "Register"
        }
    },
    th: {
        nav: {
            feed: "หน้าฟีดหลัก",
            departments: "คณะและภาควิชา",
            history: "ประวัติกิจกรรม",
            profile: "โปรไฟล์ส่วนตัว",
            admin: "จัดการระบบ",
            chat: "แชทข้อความ",
            stats: "สถิติวิชาการ"
        },
        sidebar: {
            active_node: "บัญชีผู้ใช้",
            protocol_status: "สถานะ: ออนไลน์",
            logout: "ออกจากระบบ"
        },
        feed: {
            input_headline: "เขียนโพสต์ใหม่",
            transmission_headline: "หัวข้อเรื่อง...",
            placeholder: (name: string) => `สวัสดีคุณ ${name}, มีเรื่องราวอะไรให้อัปเดตบ้าง?`,
            global_registry: "สำหรับทุกคน",
            restricted_sector: "เฉพาะในคณะ",
            sync_node: "โพสต์เลย",
            protocol_feed: "ฟีดกิจกรรมล่าสุด",
            ago: "ที่แล้ว",
            access: "สิทธิ์การเข้าถึง",
            rel_efficiency: "ประสิทธิภาพ"
        },
        chat: {
            waiting: "เริ่มการพูดคุยได้เลย...",
            initial_line: "เริ่มการเชื่อมต่อแล้ว พร้อมสำหรับการส่งข้อความ",
            input_placeholder: "พิมพ์ข้อความที่นี่...",
            send: "ส่งข้อความ"
        },
        profile: {
            broadcast: "ดูโปรไฟล์สาธารณะ",
            active_domains: "โดเมนที่ใช้งาน",
            institutional_sectors: "คณะวิชา",
            registry_empty: "ไม่มีข้อมูล"
        },
        auth: {
            login_title: "เข้าสู่ระบบ",
            login_subtitle: "เข้าสู่ระบบ SSP Community เพื่อพูดคุยและอัพเดตข้อมูลในวิทยาลัย",
            email_label: "อีเมล",
            email_placeholder: "example@ssp.ac.th",
            password_label: "รหัสผ่าน",
            password_placeholder: "••••••••",
            login_button: "เข้าสู่ระบบ",
            register_prompt: "ยังไม่มีบัญชี?",
            register_link: "สมัครสมาชิก"
        }
    }
};

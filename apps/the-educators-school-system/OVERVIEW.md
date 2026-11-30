# The Educators — School Management System

A management system for running a primary school day to day. It's for the school office (Super Admin), the accountant and the teachers, who all sign in with an emailed code.

- **Super Admin**: the full dashboard (money, attendance, class summary), admissions, students, staff, classes and subjects, attendance, fees, expenses, exams, diary, noticeboard and settings.
- **Accountant**: admissions, students, fees and vouchers, and expenses.
- **Teacher**: their own dashboard. They can mark attendance for their own section, enter marks for their own subjects, and add homework diary entries.

Only people on the Staff list can get in. While the Staff list has no Super Admin, the first person to sign in becomes one.

The design follows the school's reference screenshots: a navy sidebar, colourful stat tiles and quick-action buttons. Money is shown in KES.

## Student support expansion
The system now also covers the wider student support work of a primary school: educational levels (PPS, Daycare, KG, Grades 1–4, Grades 5–8), academic years, teacher records, health monitoring for health staff (with an audit trail), playground scheduling, live KPIs, reports with PDF and Excel export, an EMIS data-exchange prototype (file-based, not connected to the official API), in-app notifications, and six interface languages. New roles: School Director, Registrar, Health Officer, Report Officer and EMIS Officer. See README.md for the role matrix and testing checklist.

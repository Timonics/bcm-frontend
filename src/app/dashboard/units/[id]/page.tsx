"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Crown,
  Grid3x3,
  ShieldCheck,
  Target,
  User,
  UserPlus,
  Users,
  Clock3,
  CircleDot,
  Settings,
} from "lucide-react";
import styles from "@/styles/unitDetail.module.css";

type UnitCategory = "Administrative" | "Ministry" | "Support" | "Outreach";

interface UnitDetail {
  id: string;
  name: string;
  subtitle: string;
  coordinator: string;
  category: UnitCategory;
  description: string;
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  leadershipCount: number;
  leadershipAlerts: number;
  founded: string;
  meetingSchedule: string;
  objectives: string[];
  responsibilities: string[];
  notes: string[];
}

const UNIT_DETAILS: UnitDetail[] = [
  {
    id: "teaching",
    name: "Teaching Unit",
    subtitle: "Unit overview and management",
    coordinator: "Brother Matthew King",
    category: "Ministry",
    description:
      "The Teaching Unit is responsible for all teaching ministries within the church, including Sunday School, Bible study classes, discipleship programs, and educational content development. Our mission is to equip members with sound biblical knowledge and foster spiritual growth.",
    totalMembers: 28,
    activeMembers: 26,
    inactiveMembers: 2,
    leadershipCount: 8,
    leadershipAlerts: 2,
    founded: "March 15, 2015",
    meetingSchedule: "Wednesdays at 7:00 PM",
    objectives: [
      "Provide quality biblical teaching to all age groups",
      "Develop and maintain curriculum for all teaching programs",
      "Train and equip teachers and facilitators",
      "Monitor and evaluate teaching effectiveness",
    ],
    responsibilities: [
      "Sunday School coordination and oversight",
      "Bible study group management",
      "Teacher recruitment and training",
      "Curriculum development and review",
      "Educational resource management",
    ],
    notes: [
      "Units do not have age restrictions - members of all ages can participate",
      "Leadership positions are subject to term limits and expiry tracking",
      "Unit coordinators are responsible for overall unit direction and operations",
      "Regular meetings help maintain unit cohesion and effectiveness",
    ],
  },
  {
    id: "media",
    name: "Media Team",
    subtitle: "Unit overview and management",
    coordinator: "Sister Rachel Adams",
    category: "Support",
    description:
      "The Media Team manages all audio-visual systems, live streaming, photography, and digital content production to support worship services and church programs.",
    totalMembers: 15,
    activeMembers: 15,
    inactiveMembers: 0,
    leadershipCount: 5,
    leadershipAlerts: 0,
    founded: "June 8, 2018",
    meetingSchedule: "Fridays at 6:00 PM",
    objectives: [
      "Deliver consistent media support for all services",
      "Maintain and improve church media equipment",
      "Train volunteers in production tools",
      "Ensure quality broadcasts and recordings",
    ],
    responsibilities: [
      "Live streaming operations",
      "Audio engineering and sound checks",
      "Visual projection and presentation",
      "Photography and media archive",
      "Technical troubleshooting",
    ],
    notes: [
      "Media support is required for all major services",
      "Equipment checks should happen before each event",
      "New members require onboarding before assignment",
      "All content follows church communication policy",
    ],
  },
  {
    id: "welfare",
    name: "Welfare Unit",
    subtitle: "Unit overview and management",
    coordinator: "Sister Grace Wilson",
    category: "Support",
    description:
      "The Welfare Unit coordinates member care, visitation support, and compassionate outreach for members and families in need.",
    totalMembers: 22,
    activeMembers: 20,
    inactiveMembers: 2,
    leadershipCount: 6,
    leadershipAlerts: 1,
    founded: "January 10, 2016",
    meetingSchedule: "Tuesdays at 6:30 PM",
    objectives: [
      "Strengthen practical care for members",
      "Coordinate welfare interventions quickly",
      "Track member support needs consistently",
      "Build compassionate volunteer culture",
    ],
    responsibilities: [
      "Hospital and home visitation",
      "Emergency support coordination",
      "Family care follow-up",
      "Welfare case documentation",
      "Volunteer scheduling",
    ],
    notes: [
      "Sensitive member information must be handled confidentially",
      "Support requests should be documented for accountability",
      "Welfare team coordinates with leadership for major interventions",
      "Follow-up reports are required after each welfare case",
    ],
  },
  {
    id: "protocol",
    name: "Protocol Unit",
    subtitle: "Unit overview and management",
    coordinator: "Brother David Lee",
    category: "Administrative",
    description:
      "The Protocol Unit handles event coordination, guest reception, seating logistics, and general order during church activities.",
    totalMembers: 18,
    activeMembers: 17,
    inactiveMembers: 1,
    leadershipCount: 5,
    leadershipAlerts: 0,
    founded: "May 3, 2017",
    meetingSchedule: "Saturdays at 5:00 PM",
    objectives: [
      "Ensure orderly service flow",
      "Improve guest reception experience",
      "Maintain clear event protocols",
      "Support smooth worship operations",
    ],
    responsibilities: [
      "Service flow coordination",
      "Guest reception and placement",
      "Event logistics planning",
      "Ushering support supervision",
      "Special service protocol",
    ],
    notes: [
      "Protocol assignments should be published ahead of services",
      "Team members should arrive before all scheduled events",
      "Guest handling guidelines must be reviewed monthly",
      "Close coordination with security and media is required",
    ],
  },
  {
    id: "outreach",
    name: "Outreach Unit",
    subtitle: "Unit overview and management",
    coordinator: "Brother James Parker",
    category: "Outreach",
    description:
      "The Outreach Unit drives evangelism and community impact through missions, campaigns, and neighborhood engagement programs.",
    totalMembers: 35,
    activeMembers: 32,
    inactiveMembers: 3,
    leadershipCount: 9,
    leadershipAlerts: 1,
    founded: "September 12, 2014",
    meetingSchedule: "Thursdays at 7:30 PM",
    objectives: [
      "Expand community evangelism presence",
      "Equip members for effective witnessing",
      "Support missionary initiatives",
      "Track outreach impact and outcomes",
    ],
    responsibilities: [
      "Field evangelism coordination",
      "Community program organization",
      "Mission support planning",
      "Outreach resources management",
      "Follow-up and discipleship referrals",
    ],
    notes: [
      "All outreach activities should be scheduled with church calendar",
      "Attendance and conversion records must be maintained",
      "Teams should submit post-outreach reports",
      "Safety protocols apply to all field visits",
    ],
  },
  {
    id: "music",
    name: "Music Ministry",
    subtitle: "Unit overview and management",
    coordinator: "Sister Mary Johnson",
    category: "Ministry",
    description:
      "Music Ministry leads worship expression through choir, instruments, and music planning for services and special programs.",
    totalMembers: 42,
    activeMembers: 40,
    inactiveMembers: 2,
    leadershipCount: 8,
    leadershipAlerts: 0,
    founded: "April 2, 2013",
    meetingSchedule: "Fridays at 7:00 PM",
    objectives: [
      "Lead spiritually sound worship experiences",
      "Develop music team skills",
      "Coordinate music across all services",
      "Maintain healthy rehearsal culture",
    ],
    responsibilities: [
      "Choir coordination",
      "Band scheduling",
      "Song set planning",
      "Rehearsal organization",
      "Music library management",
    ],
    notes: [
      "Rehearsal attendance is mandatory for active members",
      "Set lists should be submitted ahead of services",
      "Coordination with media team is required for lyrics",
      "Instrument maintenance checks should be documented",
    ],
  },
  {
    id: "finance",
    name: "Finance Unit",
    subtitle: "Unit overview and management",
    coordinator: "Brother Thomas Chen",
    category: "Administrative",
    description:
      "Finance Unit oversees budgeting, accounting, treasury operations, and financial compliance for church operations.",
    totalMembers: 12,
    activeMembers: 12,
    inactiveMembers: 0,
    leadershipCount: 4,
    leadershipAlerts: 0,
    founded: "August 20, 2012",
    meetingSchedule: "Mondays at 6:00 PM",
    objectives: [
      "Maintain transparent financial records",
      "Strengthen stewardship accountability",
      "Support timely financial reporting",
      "Improve budget planning discipline",
    ],
    responsibilities: [
      "Budget preparation and tracking",
      "Expense and payment oversight",
      "Financial reporting",
      "Treasury reconciliation",
      "Audit readiness",
    ],
    notes: [
      "All transactions require documented approvals",
      "Monthly reports should be submitted on schedule",
      "Finance records must be securely archived",
      "Unit supports other departments with budget guidance",
    ],
  },
  {
    id: "youth",
    name: "Youth Ministry",
    subtitle: "Unit overview and management",
    coordinator: "Sister Emily Davis",
    category: "Ministry",
    description:
      "Youth Ministry mentors teenagers and young adults through discipleship, fellowship, and leadership development programs.",
    totalMembers: 25,
    activeMembers: 23,
    inactiveMembers: 2,
    leadershipCount: 7,
    leadershipAlerts: 3,
    founded: "November 6, 2016",
    meetingSchedule: "Sundays at 4:00 PM",
    objectives: [
      "Build strong youth discipleship culture",
      "Develop youth leadership pipeline",
      "Increase youth engagement in church life",
      "Provide mentorship and guidance",
    ],
    responsibilities: [
      "Youth program planning",
      "Mentorship coordination",
      "Youth events and retreats",
      "Volunteer recruitment",
      "Parent engagement support",
    ],
    notes: [
      "Programs should align with safeguarding guidelines",
      "Youth attendance trends should be reviewed monthly",
      "Leaders should complete mentorship check-ins",
      "Cross-unit collaboration encouraged for youth events",
    ],
  },
];

function getCategoryClass(category: UnitCategory) {
  if (category === "Administrative") return styles.categoryAdmin;
  if (category === "Support") return styles.categorySupport;
  if (category === "Outreach") return styles.categoryOutreach;
  return styles.categoryMinistry;
}

export default function UnitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const unitId = params.id as string;

  const unit =
    UNIT_DETAILS.find((item) => item.id === unitId) ??
    UNIT_DETAILS[0];

  return (
    <div className={styles.page}>
      <section className={styles.titleRow}>
        <div className={styles.titleLeft}>
          <button className={styles.backButton} onClick={() => router.push("/dashboard/units")}> 
            <ArrowLeft width={18} height={18} />
          </button>
          <div>
            <h1 className={styles.title}>{unit.name}</h1>
            <p className={styles.subtitle}>{unit.subtitle}</p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.outlineButton}>
            <Settings width={16} height={16} />
            Edit Unit
          </button>
          <button className={styles.primaryButton}>
            <UserPlus width={16} height={16} />
            Add Member
          </button>
        </div>
      </section>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Total Members</p>
          <p className={styles.statValue}>{unit.totalMembers}</p>
          <div className={`${styles.statIconBox} ${styles.iconBlue}`}>
            <Users width={22} height={22} />
          </div>
        </article>

        <article className={styles.statCard}>
          <p className={styles.statLabel}>Active Members</p>
          <p className={styles.statValue}>{unit.activeMembers}</p>
          <div className={`${styles.statIconBox} ${styles.iconGreen}`}>
            <User width={22} height={22} />
          </div>
        </article>

        <article className={styles.statCard}>
          <p className={styles.statLabel}>Leadership</p>
          <p className={styles.statValue}>{unit.leadershipCount}</p>
          <span className={styles.alertBadge}>{unit.leadershipAlerts} alerts</span>
          <div className={`${styles.statIconBox} ${styles.iconOrange}`}>
            <Crown width={22} height={22} />
          </div>
        </article>

        <article className={styles.statCard}>
          <p className={styles.statLabel}>Status</p>
          <p className={styles.statValue}>Active</p>
          <div className={`${styles.statIconBox} ${styles.iconGreen}`}>
            <ShieldCheck width={22} height={22} />
          </div>
        </article>
      </section>

      <section className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <div className={styles.infoTitleWrap}>
            <div className={styles.infoIcon}>
              <Grid3x3 width={18} height={18} />
            </div>
            <h2 className={styles.sectionTitle}>Unit Information</h2>
          </div>
          <span className={`${styles.categoryBadge} ${getCategoryClass(unit.category)}`}>{unit.category}</span>
        </div>

        <p className={styles.description}>{unit.description}</p>

        <div className={styles.metaGrid}>
          <div className={styles.metaItem}>
            <div className={`${styles.metaIcon} ${styles.iconBlue}`}>
              <User width={16} height={16} />
            </div>
            <div>
              <p className={styles.metaLabel}>Coordinator</p>
              <p className={styles.metaValue}>{unit.coordinator}</p>
            </div>
          </div>

          <div className={styles.metaItem}>
            <div className={`${styles.metaIcon} ${styles.iconOrange}`}>
              <Calendar width={16} height={16} />
            </div>
            <div>
              <p className={styles.metaLabel}>Founded</p>
              <p className={styles.metaValue}>{unit.founded}</p>
            </div>
          </div>

          <div className={styles.metaItem}>
            <div className={`${styles.metaIcon} ${styles.iconBlue}`}>
              <Clock3 width={16} height={16} />
            </div>
            <div>
              <p className={styles.metaLabel}>Meeting Schedule</p>
              <p className={styles.metaValue}>{unit.meetingSchedule}</p>
            </div>
          </div>

          <div className={styles.metaItem}>
            <div className={`${styles.metaIcon} ${styles.iconGreen}`}>
              <Users width={16} height={16} />
            </div>
            <div>
              <p className={styles.metaLabel}>Membership</p>
              <p className={styles.metaValue}>
                {unit.activeMembers} active, {unit.inactiveMembers} inactive
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.twoCol}>
        <article className={styles.panelCard}>
          <h3 className={styles.panelTitle}>
            <Target width={18} height={18} />
            Unit Objectives
          </h3>
          <ul className={styles.objectivesList}>
            {unit.objectives.map((objective, index) => (
              <li key={objective} className={styles.numberedItem}>
                <span className={styles.numberPill}>{index + 1}</span>
                <span>{objective}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className={styles.panelCard}>
          <h3 className={styles.panelTitle}>
            <Settings width={18} height={18} />
            Key Responsibilities
          </h3>
          <ul className={styles.bulletedList}>
            {unit.responsibilities.map((item) => (
              <li key={item} className={styles.bulletedItem}>
                <CircleDot width={14} height={14} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className={styles.linkCards}>
        <article className={styles.linkCard}>
          <div>
            <h3 className={styles.linkCardTitle}>Leadership Team</h3>
            <p className={styles.linkCardMeta}>{unit.leadershipCount} positions</p>
            <span className={styles.alertBadge}>{unit.leadershipAlerts} alerts</span>
          </div>
          <Link className={styles.linkAction} href="/dashboard/leadership">
            View Details
          </Link>
        </article>

        <article className={styles.linkCard}>
          <div>
            <h3 className={styles.linkCardTitle}>Unit Members</h3>
            <p className={styles.linkCardMeta}>{unit.totalMembers} total members</p>
            <p className={styles.linkCardSub}>{unit.activeMembers} active</p>
          </div>
          <Link className={styles.linkAction} href="/dashboard/members">
            View List
          </Link>
        </article>
      </section>

      <section className={styles.notesCard}>
        <h3 className={styles.notesTitle}>Unit Management Notes</h3>
        <ul className={styles.notesList}>
          {unit.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

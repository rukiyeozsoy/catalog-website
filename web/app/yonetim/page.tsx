import type { Metadata } from "next";
import { Panel } from "@/components/panel";
import "./yonetim.css";

export const metadata: Metadata = { title: "Yönetim", robots: { index: false, follow: false } };
export default function Sayfa() { return <Panel />; }

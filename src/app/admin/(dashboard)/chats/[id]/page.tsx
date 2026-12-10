import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ChatThreadView } from "@/components/admin/chat-thread";
import { getChat } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Chat" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const chat = await getChat(id);
  if (!chat) notFound();
  return <ChatThreadView thread={chat.thread} initial={chat.messages} />;
}

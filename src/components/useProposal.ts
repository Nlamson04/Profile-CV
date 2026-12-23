"use client";
import { useSyncExternalStore } from "react";
import { proposals } from "@/data/proposals";

function readSelection() {
  const id = new URLSearchParams(window.location.search).get("project");
  return Math.max(
    0,
    proposals.findIndex((p) => p.slug === id),
  );
}
function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("proposal-change", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("proposal-change", refresh);
  };
}
function select(slug: string) {
  if (!proposals.some((v) => v.slug === slug)) return;
  const url = new URL(location.href);
  url.searchParams.set("project", slug);
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event("proposal-change"));
}
export function useProposal() {
  const index = useSyncExternalStore(subscribe, readSelection, () => 0);
  return { index, item: proposals[index], select };
}

import "server-only";
import { mockRepo } from "./mock";
import { supabaseRepo } from "./supabase";
import type { Repo } from "./types";

/** Supabase dipakai bila URL + anon key terisi; selain itu mock (JSON lokal). */
export const adaSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const repo: Repo = adaSupabase ? supabaseRepo : mockRepo;

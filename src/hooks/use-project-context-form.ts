"use client";

import {
  mergeProjectDefaults,
  writeProjectContext,
  type StoredProjectContext,
} from "@/lib/project-context";
import { useEffect, useRef, useState } from "react";

export function useProjectContextForm<T extends StoredProjectContext>(defaults: T) {
  const defaultsRef = useRef(defaults);
  const [form, setForm] = useState<T>(defaults);

  useEffect(() => {
    setForm(mergeProjectDefaults(defaultsRef.current));
  }, []);

  useEffect(() => {
    writeProjectContext(form);
  }, [form]);

  return [form, setForm] as const;
}

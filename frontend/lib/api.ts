import { useQuery, QueryClient } from "@tanstack/react-query";
import { create } from "zustand";
export type Row = Record<string, any>;
export const base = "/api/v1/";
export const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 2500 } },
});
export const useNotice = create<{
  message: string;
  set: (message: string) => void;
}>((set) => ({ message: "", set: (message) => set({ message }) }));
let timer: ReturnType<typeof setTimeout>;
export function notify(message: string) {
  useNotice.getState().set(message);
  clearTimeout(timer);
  timer = setTimeout(() => useNotice.getState().set(""), 5000);
}
export async function api(
  path: string,
  method = "GET",
  data?: unknown,
  key?: string,
) {
  const r = await fetch(base + path, {
    method,
    headers: {
      ...(key ? { "x-api-key": key } : {}),
      ...(data instanceof FormData
        ? {}
        : { "content-type": "application/json" }),
    },
    body: data instanceof FormData ? data : JSON.stringify(data),
  });
  const value = await r.json().catch(() => ({ detail: "Server unavailable" }));
  if (!r.ok)
    throw Error(
      typeof value.detail === "string"
        ? value.detail
        : JSON.stringify(value.detail),
    );
  if (method !== "GET") void client.invalidateQueries();
  return value;
}
export function useData<T = Row[]>(
  path: string,
  placeholder: T = [] as T,
  refresh = false,
): T {
  const query = useQuery({
    queryKey: [path],
    queryFn: () => api(path),
    enabled: !!path,
    refetchInterval: refresh ? 3000 : false,
  });
  if (query.error) return placeholder;
  return query.data ?? placeholder;
}
export function upload(
  caseId: string,
  file: File,
  progress: (v: number) => void,
): Promise<Row> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("investigation_id", caseId);
  fd.append("sha512", "true");
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("POST", base + "evidence/upload");
    x.upload.onprogress = (e) =>
      progress(Math.round((100 * e.loaded) / e.total));
    x.onerror = () => reject(Error("Upload failed"));
    x.onload = () => {
      const data = x.response;
      if (x.status === 200) {
        void client.invalidateQueries();
        resolve(data);
      } else reject(Error(data?.detail || "Upload rejected"));
    };
    x.responseType = "json";
    x.send(fd);
  });
}
export const fileURL = (id: string) => base + "evidence/" + id + "/original";
export const artifacts = (id: string) =>
  base + "analyses/" + id + "/artifacts/";
export const stamp = (time: string) => new Date(time).toLocaleString();
export const save = (data: unknown, name: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

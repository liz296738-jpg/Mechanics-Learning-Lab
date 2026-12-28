import { getPreview, localRequest } from "@/modules/exams/local";

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development" || !localRequest(request.headers)) {
    return new Response(null, { status: 404, headers });
  }
  const params = new URL(request.url).searchParams;
  // 未导入、旧版索引和损坏的私有记录都不能进入预览。不得回传路径或内部报错。
  const result = await getPreview(params).catch(() => null);
  if (!result && params.size) return new Response(null, { status: 404, headers });
  return Response.json(result ?? { ready: false }, { headers });
}

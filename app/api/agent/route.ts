// Retired. All dashboard mutations go through Eve's approval flow.
export function POST() {
  return new Response(null, { status: process.env.NODE_ENV === "production" ? 401 : 410 });
}
export const GET = POST;

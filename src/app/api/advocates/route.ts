import { NextRequest } from "next/server";
import { ilike, or, sql, asc } from "drizzle-orm";
import db from "../../../db";
import { advocates } from "../../../db/schema";
import { advocateData } from "../../../db/seed/advocates";
import type { Advocate, AdvocatesResponse } from "../../../types/advocate";

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, parseInt(searchParams.get("limit") || String(DEFAULT_PAGE_SIZE), 10))
    );
    const offset = (page - 1) * limit;

    const useDatabase = !!process.env.DATABASE_URL;

    let data: Advocate[];
    let total: number;

    if (useDatabase) {
      const searchLower = search.toLowerCase();

      if (search) {
        const conditions = [
          ilike(advocates.firstName, `%${searchLower}%`),
          ilike(advocates.lastName, `%${searchLower}%`),
          ilike(advocates.city, `%${searchLower}%`),
          ilike(advocates.degree, `%${searchLower}%`),
          sql`CAST(${advocates.yearsOfExperience} AS TEXT) LIKE ${`%${searchLower}%`}`,
          sql`CAST(${advocates.phoneNumber} AS TEXT) LIKE ${`%${searchLower}%`}`,
          sql`EXISTS (
            SELECT 1 FROM jsonb_array_elements_text(${advocates.specialties}) AS specialty
            WHERE LOWER(specialty) LIKE ${`%${searchLower}%`}
          )`,
        ];

        const countResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(advocates)
          .where(or(...conditions));

        total = Number(countResult[0]?.count || 0);

        const results = await db
          .select()
          .from(advocates)
          .where(or(...conditions))
          .limit(limit)
          .offset(offset)
          .orderBy(asc(advocates.lastName), asc(advocates.firstName));

        data = results.map((advocate: any) => ({
          id: advocate.id,
          firstName: advocate.firstName,
          lastName: advocate.lastName,
          city: advocate.city,
          degree: advocate.degree,
          specialties: Array.isArray(advocate.specialties)
            ? advocate.specialties
            : [],
          yearsOfExperience: advocate.yearsOfExperience,
          phoneNumber: Number(advocate.phoneNumber),
          createdAt: advocate.createdAt,
        }));
      } else {
        const countResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(advocates);

        total = Number(countResult[0]?.count || 0);

        const results = await db
          .select()
          .from(advocates)
          .limit(limit)
          .offset(offset)
          .orderBy(asc(advocates.lastName), asc(advocates.firstName));

        data = results.map((advocate: any) => ({
          id: advocate.id,
          firstName: advocate.firstName,
          lastName: advocate.lastName,
          city: advocate.city,
          degree: advocate.degree,
          specialties: Array.isArray(advocate.specialties)
            ? advocate.specialties
            : [],
          yearsOfExperience: advocate.yearsOfExperience,
          phoneNumber: Number(advocate.phoneNumber),
          createdAt: advocate.createdAt,
        }));
      }
    } else {
      let filteredData = advocateData;

      if (search) {
        const searchLower = search.toLowerCase();
        filteredData = advocateData.filter((advocate: Advocate) => {
          return (
            advocate.firstName.toLowerCase().includes(searchLower) ||
            advocate.lastName.toLowerCase().includes(searchLower) ||
            advocate.city.toLowerCase().includes(searchLower) ||
            advocate.degree.toLowerCase().includes(searchLower) ||
            advocate.yearsOfExperience.toString().includes(searchLower) ||
            advocate.phoneNumber.toString().includes(searchLower) ||
            advocate.specialties.some((s) =>
              s.toLowerCase().includes(searchLower)
            )
          );
        });
      }

      total = filteredData.length;
      data = filteredData.slice(offset, offset + limit);
    }

    const response: AdvocatesResponse = {
      data,
      total,
      page,
      limit,
    };

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching advocates:", error);
    return Response.json(
      { error: "Failed to fetch advocates", data: [] },
      { status: 500 }
    );
  }
}

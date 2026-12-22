import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const work = defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/work" }),
    schema: z.object({
        title: z.string(),
        summary: z.string(),
        period: z.string(),
        company: z.string(),
        role: z.string(),
        // 팀 규모. 있으면 인쇄 페이지 사례 머리에 기간·팀 규모·역할 줄로 나온다
        team: z.string().optional(),
        highlights: z.array(z.string()).length(3),
        stack: z.array(z.string()),
        // 홈 대표 사례 카드에 넣는 그림. 구조도(svg)는 카드 아래쪽에 넓게, 게임 화면은 오른쪽에 세로로 놓인다
        // focus: 그림이 잘릴 때 남길 세로 위치 (0% 가 맨 위)
        cover: z
            .object({
                src: z.string(),
                alt: z.string(),
                focus: z.string().default("0%"),
            })
            .optional(),
        order: z.number(),
        // false면 대표 사례 카드에 넣지 않고, 아카이브의 replaces 항목에서 이 페이지로 잇는다
        featured: z.boolean().default(true),
        // projects.json에서 이 사례에 해당하는 항목의 title (대표 사례면 아카이브 목록에서 제외)
        replaces: z.string(),
    }),
});

export const collections = { work };

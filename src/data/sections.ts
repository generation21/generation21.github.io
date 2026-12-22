// 홈(index.astro)과 제출용 인쇄 페이지(print.astro)가 같은 목록을 그리도록 섹션 데이터를 한 곳에서 만든다.
import { getCollection } from "astro:content";
import about from "./about.json";
import projects from "./projects.json";
import papers from "./papers.json";

// extraCases: 대표 사례는 아니지만 함께 전문을 실을 사례 (PDF 전체본이 쓴다)
export async function getSections(extraCases: string[] = []) {
    const allWork = await getCollection("work");
    const work = allWork
        .filter((w) => w.data.featured || extraCases.includes(w.id))
        .sort((a, b) => a.data.order - b.data.order);
    const replaced = new Set(work.map((w) => w.data.replaces));
    // 대표 사례가 아닌 상세 페이지: 아카이브 항목 title → 페이지 주소
    const detailPages = new Map(
        allWork
            .filter((w) => !w.data.featured)
            .map((w) => [w.data.replaces, `/work/${w.id}/`]),
    );

    const categories = [
        { key: "Personal", label: "개인 프로젝트" },
        { key: "LLM-Service", label: "LLM 서비스" },
        { key: "AI-Serving", label: "AI 서빙·인프라" },
        { key: "Game", label: "게임" },
        { key: "AI-Research", label: "AI 연구" },
        { key: "Web-Application", label: "웹" },
    ];
    const others = projects.filter((p) => !replaced.has(p.title));
    const byCategory = (items: typeof projects) =>
        categories
            .map((c) => ({
                ...c,
                items: items.filter((p) => p.category === c.key),
            }))
            .filter((c) => c.items.length > 0);
    const archive = byCategory(others);
    // 홈은 brief 가 있는 프로젝트만 펼쳐 보이고 나머지는 접는다
    const picked = others.filter((p) => p.brief);
    const folded = byCategory(others.filter((p) => !p.brief));

    const paperGroups = [
        { key: "Paper", label: "논문" },
        { key: "AI-Challenge", label: "챌린지" },
    ].map((g) => ({ ...g, items: papers.filter((p) => p.category === g.key) }));

    const experience = [...about.office, ...about.school];

    return {
        work,
        detailPages,
        archive,
        picked,
        folded,
        paperGroups,
        experience,
    };
}

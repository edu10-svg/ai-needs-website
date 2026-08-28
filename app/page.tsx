"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

type RequestPost = {
  id: number;
  team: string;
  title: string;
  content: string;
  createdAt: string;
};

type RequestPostRow = {
  id: number;
  team: string;
  title: string;
  content: string;
  created_at: string;
};

const formatCreatedAt = (createdAt: string) => {
  const date = new Date(createdAt);
  const elapsedMinutes = Math.floor((Date.now() - date.getTime()) / 60_000);

  if (elapsedMinutes < 1) return "방금";
  if (elapsedMinutes < 60) return `${elapsedMinutes}분 전`;
  if (elapsedMinutes < 1_440) return "오늘";

  return date.toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
};

const toRequestPost = (post: RequestPostRow): RequestPost => ({
  id: post.id,
  team: post.team,
  title: post.title,
  content: post.content,
  createdAt: formatCreatedAt(post.created_at),
});

export default function Home() {
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);
  const [posts, setPosts] = useState<RequestPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<RequestPost | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [team, setTeam] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!selectedPost) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setSelectedPost(null);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedPost]);

  useEffect(() => {
    let isCurrent = true;

    const loadPosts = async () => {
      const { data, error: loadError } = await supabase
        .from("request_posts")
        .select("id, team, title, content, created_at")
        .order("created_at", { ascending: false });

      if (!isCurrent) return;

      if (loadError) {
        setError("게시글을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
      } else {
        setPosts((data as RequestPostRow[]).map(toRequestPost));
      }
      setIsLoadingPosts(false);
    };

    void loadPosts();
    return () => {
      isCurrent = false;
    };
  }, []);

  const goToForm = () => {
    setIsWelcomeOpen(false);
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!team.trim() || !title.trim() || !content.trim()) {
      setError("팀명, 제목, 내용을 모두 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    const { data, error: insertError } = await supabase
      .from("request_posts")
      .insert({ team: team.trim(), title: title.trim(), content: content.trim() })
      .select("id, team, title, content, created_at")
      .single();

    if (insertError || !data) {
      setError("요청을 등록하지 못했습니다. 잠시 후 다시 시도해주세요.");
      setIsSubmitting(false);
      return;
    }

    setPosts((current) => [toRequestPost(data as RequestPostRow), ...current]);
    setTeam("");
    setTitle("");
    setContent("");
    setIsSubmitting(false);
  };

  return (
    <main>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="AI 요청 게시판 처음으로">
          <span aria-hidden="true">♥</span>
          <span>AI 요청 게시판</span>
        </a>
        <button className="nav-button" onClick={goToForm}>요청 남기기</button>
      </header>

      <div className="page-shell" id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <p className="eyebrow">DEPARTMENT AI REQUESTS</p>
            <h1 id="hero-title">우리 부서에 필요한<br />AI를 이야기해주세요.</h1>
          </div>
          <div className="hero-mark" aria-hidden="true">♥</div>
          <p className="hero-copy">작은 불편부터 큰 업무 변화까지.<br />익명으로 편하게 남겨주세요.</p>
        </section>

        <section className="request-section" ref={formRef} aria-labelledby="form-title">
          <div className="section-heading">
            <p className="eyebrow">NEW REQUEST</p>
            <h2 id="form-title">AI 활용 요청 남기기</h2>
            <p>담당자 정보 없이, 부서의 목소리만 남길 수 있습니다.</p>
          </div>
          <form className="request-form card" onSubmit={submitRequest} noValidate>
            <label>
              <span>팀명</span>
              <input value={team} onChange={(e) => setTeam(e.target.value)} placeholder="예: 정책기획팀" maxLength={30} />
            </label>
            <label>
              <span>제목</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="어떤 도움이 필요한가요?" maxLength={80} />
            </label>
            <label>
              <span>내용</span>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="현재 겪는 어려움과 AI로 해결하고 싶은 일을 자유롭게 적어주세요." rows={5} maxLength={1000} />
            </label>
            <div className="form-footer">
              <p className="form-note">익명으로 등록됩니다.</p>
              <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "등록 중..." : "요청 등록하기"} <span aria-hidden="true">→</span></button>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
          </form>
        </section>

        <section className="board-section" aria-labelledby="board-title">
          <div className="board-header">
            <div>
              <p className="eyebrow">REQUEST BOARD</p>
              <h2 id="board-title">등록된 요청</h2>
            </div>
            <div className="board-controls">
              <p className="count"><strong>{posts.length}</strong> REQUESTS</p>
              <div className="view-switcher" aria-label="목록 보기 방식">
                <button className={viewMode === "list" ? "active" : ""} onClick={() => setViewMode("list")} aria-pressed={viewMode === "list"}>리스트</button>
                <button className={viewMode === "card" ? "active" : ""} onClick={() => setViewMode("card")} aria-pressed={viewMode === "card"}>카드</button>
              </div>
            </div>
          </div>
          <div className={viewMode === "list" ? "post-list" : "post-grid"}>
            {isLoadingPosts && <p>게시글을 불러오는 중입니다.</p>}
            {!isLoadingPosts && posts.length === 0 && <p>아직 등록된 요청이 없습니다. 첫 요청을 남겨주세요.</p>}
            {posts.map((post, index) => (
              <button className={`post-card card ${viewMode === "card" && index === 0 ? "featured" : ""}`} key={post.id} onClick={() => setSelectedPost(post)}>
                <div className="post-meta"><span>{post.team}</span><span>{post.createdAt}</span></div>
                <h3>{post.title}</h3>
                <p>{post.content}</p>
                <span className="read-more">자세히 보기 <b aria-hidden="true">→</b></span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {isWelcomeOpen && (
        <div className="modal-backdrop" role="presentation">
          <section className="welcome-modal card" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
            <span className="modal-mark" aria-hidden="true">♥</span>
            <p className="eyebrow">AI REQUEST BOARD</p>
            <h2 id="welcome-title">당신의 부서는 AI가 필요하신가요?</h2>
            <p>편하게 이야기해주세요!</p>
            <button className="primary-button full-button" onClick={goToForm}>신청하기 <span aria-hidden="true">→</span></button>
            <button className="text-button" onClick={() => setIsWelcomeOpen(false)}>둘러보기</button>
          </section>
        </div>
      )}

      {selectedPost && (
        <div className="modal-backdrop" onMouseDown={() => setSelectedPost(null)} role="presentation">
          <article className="detail-modal card" role="dialog" aria-modal="true" aria-labelledby="detail-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="detail-top"><p className="eyebrow">{selectedPost.team}</p><button className="close-button" onClick={() => setSelectedPost(null)} aria-label="상세 내용 닫기">×</button></div>
            <h2 id="detail-title">{selectedPost.title}</h2>
            <p className="detail-date">등록일 · {selectedPost.createdAt}</p>
            <div className="detail-content">{selectedPost.content}</div>
          </article>
        </div>
      )}
    </main>
  );
}

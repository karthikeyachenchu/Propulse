import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { mockPosts, suggestedConnections, trendingTopics } from "@/data/mockData";
import {
  Heart, MessageCircle, Share2, Bookmark, Image, FileText,
  BarChart3, Send, MoreHorizontal, TrendingUp, UserPlus, Hash,
  Briefcase, MapPin, Award,
} from "lucide-react";
import type { Post } from "@/types";

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function SeekerHome() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [newPost, setNewPost] = useState("");

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const toggleBookmark = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, bookmarked: !p.bookmarked } : p
      )
    );
  };

  const handlePost = () => {
    if (!newPost.trim()) return;
    const post: Post = {
      id: crypto.randomUUID(),
      author: user?.name || "You",
      authorTitle: user?.title || "Job Seeker",
      content: newPost.trim(),
      likes: 0,
      comments: 0,
      shares: 0,
      postedAt: "Just now",
    };
    setPosts((prev) => [post, ...prev]);
    setNewPost("");
  };

  return (
    <div className="max-w-[1100px] mx-auto flex gap-5 animate-fade-in">
      {/* ─── Left Column ─── */}
      <aside className="hidden xl:block w-[240px] shrink-0 space-y-4">
        {/* Profile Card */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="h-16 bg-gradient-to-r from-primary/20 to-primary/5" />
          <div className="px-4 pb-4 -mt-7">
            <div className="w-14 h-14 rounded-full bg-primary border-[3px] border-card flex items-center justify-center text-primary-foreground text-lg font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h3 className="text-sm font-semibold text-foreground mt-2 leading-tight">
              {user?.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {user?.title || "Job Seeker"}
            </p>
            {user?.location && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {user.location}
              </p>
            )}
          </div>
          <div className="border-t border-border px-4 py-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Profile views</span>
              <span className="font-semibold text-primary">142</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Post impressions</span>
              <span className="font-semibold text-primary">1,204</span>
            </div>
          </div>
          <div className="border-t border-border px-4 py-3">
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 font-medium">
              <Briefcase className="w-3.5 h-3.5" />
              My Items
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Discover
          </h4>
          <div className="space-y-2.5">
            {[
              { icon: Award, label: "Top Voices", count: "New" },
              { icon: Hash, label: "Trending", count: "5" },
              { icon: BarChart3, label: "Analytics", count: "" },
            ].map((item) => (
              <button
                key={item.label}
                className="flex items-center gap-2.5 w-full text-left group"
              >
                <item.icon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <span className="text-sm text-foreground group-hover:text-foreground transition-colors flex-1">
                  {item.label}
                </span>
                {item.count && (
                  <span className="text-[10px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ─── Main Feed ─── */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Post Composer */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share an insight, idea, or update..."
                rows={2}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none leading-relaxed"
              />
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <div className="flex items-center gap-1">
              {[
                { icon: Image, label: "Photo", color: "text-primary" },
                { icon: FileText, label: "Article", color: "text-warning" },
                { icon: BarChart3, label: "Poll", color: "text-success" },
              ].map((item) => (
                <button
                  key={item.label}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:bg-accent transition-colors"
                >
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              ))}
            </div>
            <button
              onClick={handlePost}
              disabled={!newPost.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              Post
            </button>
          </div>
        </div>

        {/* Feed */}
        {posts.map((post, idx) => (
          <article
            key={post.id}
            className="bg-card rounded-xl border border-border overflow-hidden animate-slide-up"
            style={{ animationDelay: `${idx * 40}ms` }}
          >
            <div className="p-4">
              {/* Author row */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-foreground text-sm font-semibold shrink-0">
                  {post.author[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground truncate">{post.author}</p>
                    <span className="text-xs text-muted-foreground shrink-0">· {post.postedAt}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{post.authorTitle}</p>
                </div>
                <button className="p-1 rounded-md hover:bg-accent transition-colors shrink-0">
                  <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              {/* Content */}
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line mt-3">
                {post.content}
              </p>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-medium text-primary bg-primary/8 px-2 py-0.5 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Engagement counts */}
            <div className="px-4 py-2 flex items-center justify-between text-xs text-muted-foreground border-t border-border/50">
              <span>{formatCount(post.likes)} likes</span>
              <div className="flex items-center gap-3">
                <span>{post.comments} comments</span>
                <span>{post.shares} shares</span>
              </div>
            </div>

            {/* Action bar */}
            <div className="px-2 py-1 flex items-center border-t border-border">
              <button
                onClick={() => toggleLike(post.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  post.liked
                    ? "text-destructive"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Heart className={`w-4 h-4 ${post.liked ? "fill-current" : ""}`} />
                Like
              </button>
              <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <MessageCircle className="w-4 h-4" />
                Comment
              </button>
              <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <button
                onClick={() => toggleBookmark(post.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  post.bookmarked
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Bookmark className={`w-4 h-4 ${post.bookmarked ? "fill-current" : ""}`} />
                Save
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* ─── Right Column ─── */}
      <aside className="hidden lg:block w-[280px] shrink-0 space-y-4">
        {/* Trending */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-semibold text-foreground">Trending Now</h4>
          </div>
          <div className="space-y-3">
            {trendingTopics.map((topic, i) => (
              <button
                key={topic.tag}
                className="w-full text-left group"
              >
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {topic.tag}
                </p>
                <p className="text-[11px] text-muted-foreground">{topic.posts} posts</p>
              </button>
            ))}
          </div>
        </div>

        {/* Suggested Connections */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">People You May Know</h4>
          <div className="space-y-3">
            {suggestedConnections.map((person) => (
              <div key={person.id} className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-foreground text-xs font-semibold shrink-0">
                  {person.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{person.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{person.title}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {person.mutualConnections} mutual connections
                  </p>
                </div>
                <button className="shrink-0 p-1.5 rounded-lg border border-border hover:bg-accent transition-colors">
                  <UserPlus className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>
          <button className="w-full text-center text-xs font-medium text-primary mt-3 hover:underline">
            See all recommendations
          </button>
        </div>

        {/* Footer */}
        <div className="px-2 space-y-2">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
            {["About", "Help", "Privacy", "Terms", "Careers"].map((link) => (
              <button key={link} className="hover:text-foreground hover:underline transition-colors">
                {link}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground">ProPulse © 2026</p>
        </div>
      </aside>
    </div>
  );
}

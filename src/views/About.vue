<template>
  <div class="about">
    <!-- 顶部 -->
    <header class="header">
      <div class="header-inner">
        <router-link to="/" class="brand">
          <span class="brand-mark">SpaceRoam</span>
          <span class="brand-divider"></span>
          <span class="brand-name">空间漫游</span>
        </router-link>
        <nav class="nav">
          <router-link to="/">首页</router-link>
          <router-link to="/about" class="active">关于</router-link>
        </nav>
      </div>
    </header>

    <!-- Hero -->
    <section class="hero">
      <div class="hero-bg" aria-hidden="true"></div>
      <div class="hero-inner">
        <span class="eyebrow">ABOUT · 项目介绍</span>
        <h1>城市与工厂的三维模型，<br />打造第一人称沉浸式漫游空间</h1>
        <p class="lede">
          SpaceRoam 是一个三维漫游空间配置与发布平台：将城市、工厂等三维模型在浏览器中配置生成，绑定节点交互，即可交付第一人称沉浸式漫游体验，并发布部署供他人访问。
        </p>
        <div class="cta">
          <router-link to="/" class="btn primary">浏览示例作品</router-link>
        </div>
      </div>
    </section>

    <!-- 数字 -->
    <section class="stats">
      <div class="stat">
        <span class="stat-num">5</span>
        <span class="stat-label">内置示例作品</span>
      </div>
      <div class="stat">
        <span class="stat-num">6</span>
        <span class="stat-label">可漫游场景</span>
      </div>
      <div class="stat">
        <span class="stat-num">3</span>
        <span class="stat-label">事件交互类型</span>
      </div>
      <div class="stat">
        <span class="stat-num">1</span>
        <span class="stat-label">第一人称视角</span>
      </div>
    </section>

    <!-- 是什么 -->
    <section class="section">
      <div class="section-head">
        <span class="label">01 · 是什么</span>
        <h2>面向三维模型，配置即可生成沉浸式漫游空间</h2>
      </div>
      <div class="two-col">
        <p>
          城市、工厂等三维模型通常停留在「看」的阶段：模型文件躺在硬盘里，缺少一套面向业务的展示与交付方式。SpaceRoam 关注的是如何让这些模型「被走进、被体验」。
        </p>
        <p>
          你只需导入 <code>.glb</code> 模型，即可在浏览器中完成场景配置、节点交互绑定与视角预览，生成可交付的第一人称漫游空间，并将其发布部署成独立作品。
        </p>
      </div>
    </section>

    <!-- 能力 -->
    <section class="section alt">
      <div class="section-head">
        <span class="label">02 · 能做什么</span>
        <h2>从模型到可交付漫游空间的完整链路</h2>
      </div>
      <div class="features">
        <div class="feature">
          <div class="feature-icon">
            <span class="dot"></span>
          </div>
          <h3>场景编辑器</h3>
          <p>配置场景模型、HDR 环境贴图、灯光色调、节点显隐与初始视角，所有改动实时保存。</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <span class="dot"></span>
          </div>
          <h3>事件绑定</h3>
          <p>在三维模型节点或任意表面点位绑定弹窗、跳转或问答事件，让空间承载讲解与引导。</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <span class="dot"></span>
          </div>
          <h3>第一人称漫游</h3>
          <p>以第一人称视角在场景中自由行走，点击节点触发已配置的交互，体验身临其境的沉浸感。</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <span class="dot"></span>
          </div>
          <h3>发布部署</h3>
          <p>配置完成的漫游空间可打包发布，部署为独立可访问的作品，供他人随时体验。</p>
        </div>
      </div>
    </section>

    <!-- 技术栈 -->
    <section class="section">
      <div class="section-head">
        <span class="label">03 · 技术栈</span>
        <h2>栈不在多，够用就好</h2>
      </div>
      <div class="stack">
        <div class="stack-item">
          <span class="stack-name">Vue 3</span>
          <span class="stack-role">视图层与组件化</span>
        </div>
        <div class="stack-item">
          <span class="stack-name">Three.js</span>
          <span class="stack-role">三维场景与渲染</span>
        </div>
        <div class="stack-item">
          <span class="stack-name">Express</span>
          <span class="stack-role">后端 API 服务</span>
        </div>
        <div class="stack-item">
          <span class="stack-name">SQLite</span>
          <span class="stack-role">账号与数据存储</span>
        </div>
        <div class="stack-item">
          <span class="stack-name">JWT</span>
          <span class="stack-role">登录鉴权</span>
        </div>
        <div class="stack-item">
          <span class="stack-name">Vite</span>
          <span class="stack-role">开发与构建</span>
        </div>
      </div>
    </section>

    <!-- 数据结构 / 事件 -->
    <section class="section alt">
      <div class="section-head">
        <span class="label">04 · 数据模型</span>
        <h2>一个空间，多个场景，节点级事件</h2>
      </div>
      <div class="data-grid">
        <div class="data-card">
          <div class="data-tag">SPACE</div>
          <h4>空间</h4>
          <p>顶层容器，对应一个可交付的漫游作品，包含一个或多个场景。</p>
          <pre><code>{ id, name, desc, createdAt }</code></pre>
        </div>
        <div class="data-card">
          <div class="data-tag">SCENE</div>
          <h4>场景</h4>
          <p>主 / 子场景各自加载独立的 <code>.glb</code> 模型与 HDR 环境。</p>
          <pre><code>{ sceneId, type, name,
  modelLinkUrl, hdrPic,
  toneMapping, lighting... }</code></pre>
        </div>
        <div class="data-card">
          <div class="data-tag">EVENT</div>
          <h4>事件</h4>
          <p>挂在节点或点上的交互单元，三种类型。</p>
          <pre><code>1 · 弹窗  { modalContent }
2 · 跳转  { jumpContent }
3 · 问答  { seniorContent }</code></pre>
        </div>
      </div>
    </section>

    <!-- 使用流程 -->
    <section class="section">
      <div class="section-head">
        <span class="label">05 · 使用流程</span>
        <h2>四步完成一个漫游空间</h2>
      </div>
      <ol class="steps">
        <li>
          <span class="step-num">1</span>
          <div class="step-body">
            <h4>放入模型</h4>
            <p>将城市、工厂等 <code>.glb</code> 模型放入 <code>/public/static/</code> 目录。</p>
          </div>
        </li>
        <li>
          <span class="step-num">2</span>
          <div class="step-body">
            <h4>配置空间</h4>
            <p>在编辑器中配置场景、灯光、初始视角，并为节点绑定事件交互。</p>
          </div>
        </li>
        <li>
          <span class="step-num">3</span>
          <div class="step-body">
            <h4>沉浸体验</h4>
            <p>以第一人称视角漫游场景，验证事件触发与镜头切换的沉浸效果。</p>
          </div>
        </li>
        <li>
          <span class="step-num">4</span>
          <div class="step-body">
            <h4>发布部署</h4>
            <p>将配置完成的漫游空间发布部署为独立作品，供他人随时访问体验。</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- 路线规划 -->
    <section class="section alt">
      <div class="section-head">
        <span class="label">06 · 路线规划</span>
        <h2>从本地工具走向开放平台</h2>
      </div>
      <div class="roadmap">
        <div class="roadmap-item current">
          <span class="roadmap-tag">当前</span>
          <h4>账号与云端工作空间</h4>
          <p>接入后端接口与账号体系，用户可注册登录、创建空白工作空间，场景配置云端保存。</p>
        </div>
        <div class="roadmap-item next">
          <span class="roadmap-tag">下一步</span>
          <h4>模型上传与管理</h4>
          <p>支持在网页内上传 GLB 模型到云端，无需手动放入 public 目录即可创建场景。</p>
        </div>
        <div class="roadmap-item future">
          <span class="roadmap-tag">未来</span>
          <h4>发布与分享</h4>
          <p>一键发布漫游空间，生成独立链接分享给他人，沉淀为可复用的空间模板。</p>
        </div>
      </div>
    </section>

    <!-- 底部 -->
    <footer class="footer">
      <div class="footer-inner">
        <span>© SpaceRoam</span>
        <router-link to="/" class="footer-link">← 浏览示例作品</router-link>
      </div>
    </footer>
  </div>
</template>

<script setup>
</script>

<style lang="scss" scoped>
.about {
  height: 100%;
  overflow-y: auto;
  background:
    radial-gradient(ellipse at 20% 0%, rgba(34, 211, 238, 0.10) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 30%, rgba(73, 72, 255, 0.08) 0%, transparent 50%),
    #050816;
  color: #e6edf7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(5, 8, 22, 0.7);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.header-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 18px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #fff;
  text-decoration: none;
}

.brand-mark {
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-divider {
  width: 1px;
  height: 12px;
  background: rgba(255, 255, 255, 0.2);
}

.brand-name {
  color: rgba(230, 237, 247, 0.6);
}

.nav {
  display: flex;
  gap: 24px;
  font-size: 13px;

  a {
    color: rgba(230, 237, 247, 0.6);
    text-decoration: none;
    transition: color 0.15s;
    &:hover { color: #22d3ee; }
    &.active { color: #22d3ee; }
  }
}

// ===== Hero =====
.hero {
  position: relative;
  padding: 120px 32px 100px;
  text-align: center;
  overflow: hidden;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.hero-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(34, 211, 238, 0.15) 0%, transparent 60%),
    repeating-linear-gradient(
      0deg,
      transparent 0,
      transparent 60px,
      rgba(255, 255, 255, 0.03) 60px,
      rgba(255, 255, 255, 0.03) 61px
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0,
      transparent 60px,
      rgba(255, 255, 255, 0.03) 60px,
      rgba(255, 255, 255, 0.03) 61px
    );
  pointer-events: none;
}

.hero-inner {
  position: relative;
  max-width: 820px;
  margin: 0 auto;
}

.eyebrow {
  display: inline-block;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: #22d3ee;
  margin-bottom: 24px;
  padding: 4px 12px;
  border: 1px solid rgba(34, 211, 238, 0.3);
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.06);
}

.hero h1 {
  font-size: 54px;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.15;
  margin-bottom: 24px;
  color: #f4f7fb;
}

.lede {
  font-size: 17px;
  line-height: 1.65;
  color: rgba(230, 237, 247, 0.65);
  max-width: 620px;
  margin: 0 auto 40px;
}

.cta {
  display: flex;
  justify-content: center;
  gap: 14px;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 10px 22px;
  font-size: 14px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.15s;
}

.btn.primary {
  background: #22d3ee;
  color: #050816;

  &:hover {
    background: #67e8f9;
    box-shadow: 0 8px 24px rgba(34, 211, 238, 0.3);
  }
}

.btn.ghost {
  background: transparent;
  color: #e6edf7;
  border: 1px solid rgba(255, 255, 255, 0.2);

  &:hover {
    border-color: rgba(34, 211, 238, 0.5);
    color: #22d3ee;
  }
}

// ===== 数字 =====
.stats {
  max-width: 1120px;
  margin: 0 auto;
  padding: 48px 32px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.stat {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-num {
  font-size: 40px;
  font-weight: 600;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-label {
  font-size: 12px;
  letter-spacing: 0.06em;
  color: rgba(230, 237, 247, 0.5);
  text-transform: uppercase;
}

// ===== Section 通用 =====
.section {
  max-width: 1120px;
  margin: 0 auto;
  padding: 80px 32px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  &.alt {
    background: rgba(5, 8, 22, 0.4);
    border-bottom-color: rgba(255, 255, 255, 0.04);
  }
}

.section-head {
  margin-bottom: 48px;

  .label {
    display: inline-block;
    font-size: 11px;
    letter-spacing: 0.1em;
    color: #22d3ee;
    margin-bottom: 14px;
    text-transform: uppercase;
  }

  h2 {
    font-size: 30px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: #fff;
    line-height: 1.3;
  }
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;

  p {
    font-size: 15px;
    line-height: 1.75;
    color: rgba(230, 237, 247, 0.7);

    code {
      font-family: 'SF Mono', Menlo, monospace;
      font-size: 13px;
      background: rgba(34, 211, 238, 0.1);
      border: 1px solid rgba(34, 211, 238, 0.2);
      padding: 1px 6px;
      border-radius: 4px;
      color: #67e8f9;
    }
  }
}

// ===== 能力 =====
.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.feature {
  padding: 28px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(15, 22, 41, 0.5);
  transition: all 0.25s;

  &:hover {
    border-color: rgba(34, 211, 238, 0.3);
    transform: translateY(-2px);
  }

  h3 {
    font-size: 17px;
    font-weight: 500;
    color: #fff;
    margin: 16px 0 10px;
  }

  p {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(230, 237, 247, 0.6);

    code {
      font-family: 'SF Mono', Menlo, monospace;
      font-size: 12px;
      background: rgba(34, 211, 238, 0.1);
      border: 1px solid rgba(34, 211, 238, 0.2);
      padding: 1px 6px;
      border-radius: 4px;
      color: #67e8f9;
    }
  }
}

.feature-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.15), rgba(73, 72, 255, 0.15));
  border: 1px solid rgba(34, 211, 238, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22d3ee;
  box-shadow: 0 0 12px #22d3ee;
}

// ===== 技术栈 =====
.stack {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stack-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  background: rgba(15, 22, 41, 0.5);
  transition: border-color 0.2s;

  &:hover { border-color: rgba(34, 211, 238, 0.3); }
}

.stack-name {
  font-size: 15px;
  font-weight: 500;
  color: #fff;
  letter-spacing: -0.01em;
}

.stack-role {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.5);
}

// ===== 数据卡片 =====
.data-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.data-card {
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(15, 22, 41, 0.5);

  h4 {
    font-size: 17px;
    font-weight: 500;
    color: #fff;
    margin: 14px 0 8px;
  }

  p {
    font-size: 13px;
    line-height: 1.65;
    color: rgba(230, 237, 247, 0.6);
    margin-bottom: 14px;

    code {
      font-family: 'SF Mono', Menlo, monospace;
      font-size: 12px;
      background: rgba(34, 211, 238, 0.1);
      border: 1px solid rgba(34, 211, 238, 0.2);
      padding: 1px 6px;
      border-radius: 4px;
      color: #67e8f9;
    }
  }

  pre {
    background: rgba(5, 8, 22, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 6px;
    padding: 12px 14px;
    overflow-x: auto;
  }

  code {
    font-family: 'SF Mono', Menlo, monospace;
    font-size: 12px;
    line-height: 1.55;
    color: rgba(230, 237, 247, 0.85);
  }
}

.data-tag {
  display: inline-block;
  font-size: 10px;
  letter-spacing: 0.12em;
  padding: 3px 8px;
  border-radius: 4px;
  background: rgba(34, 211, 238, 0.12);
  color: #22d3ee;
  border: 1px solid rgba(34, 211, 238, 0.25);
  font-weight: 600;
}

// ===== 步骤 =====
.steps {
  list-style: none;
  counter-reset: step;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.steps li {
  display: flex;
  gap: 16px;
  padding: 22px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(15, 22, 41, 0.5);
}

.step-num {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #22d3ee, #4948ff);
  color: #050816;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-body {
  flex: 1;

  h4 {
    font-size: 15px;
    font-weight: 500;
    color: #fff;
    margin-bottom: 6px;
  }

  p {
    font-size: 13px;
    line-height: 1.65;
    color: rgba(230, 237, 247, 0.6);

    code {
      font-family: 'SF Mono', Menlo, monospace;
      font-size: 12px;
      background: rgba(34, 211, 238, 0.1);
      border: 1px solid rgba(34, 211, 238, 0.2);
      padding: 1px 6px;
      border-radius: 4px;
      color: #67e8f9;
    }
  }
}

// ===== 路线规划 =====
.roadmap {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.roadmap-item {
  padding: 26px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(15, 22, 41, 0.5);
  transition: all 0.25s;

  &:hover {
    transform: translateY(-2px);
  }

  h4 {
    font-size: 16px;
    font-weight: 500;
    color: #fff;
    margin: 14px 0 8px;
  }

  p {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(230, 237, 247, 0.6);
  }

  &.current {
    border-color: rgba(34, 211, 238, 0.35);
    .roadmap-tag { color: #22d3ee; border-color: rgba(34, 211, 238, 0.4); background: rgba(34, 211, 238, 0.1); }
  }

  &.next {
    border-color: rgba(73, 72, 255, 0.35);
    .roadmap-tag { color: #a5b4fc; border-color: rgba(73, 72, 255, 0.4); background: rgba(73, 72, 255, 0.12); }
  }

  &.future {
    border-color: rgba(255, 255, 255, 0.12);
    .roadmap-tag { color: rgba(230, 237, 247, 0.6); border-color: rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.06); }
  }
}

.roadmap-tag {
  display: inline-block;
  font-size: 10px;
  letter-spacing: 0.12em;
  padding: 3px 10px;
  border-radius: 999px;
  font-weight: 600;
}

// ===== Footer =====
.footer {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(5, 8, 22, 0.6);
}

.footer-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 32px;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
}

.footer-link {
  color: rgba(230, 237, 247, 0.6);
  text-decoration: none;
  transition: color 0.15s;
  &:hover { color: #22d3ee; }
}

@media (max-width: 768px) {
  .hero { padding: 80px 24px 60px; }
  .hero h1 { font-size: 32px; }
  .stats { grid-template-columns: repeat(2, 1fr); padding: 32px 24px; }
  .section { padding: 56px 24px; }
  .section-head h2 { font-size: 22px; }
  .two-col,
  .features,
  .stack,
  .data-grid,
  .roadmap,
  .steps { grid-template-columns: 1fr; }
}
</style>
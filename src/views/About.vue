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
        <span class="eyebrow">ABOUT · 关于 SpaceRoam</span>
        <h1>城市与工厂的三维模型，<br />打造第一人称沉浸式漫游空间</h1>
        <p class="lede">
          SpaceRoam 是一个三维漫游空间产品：将城市、工厂等三维模型上传到浏览器，配置场景、绑定交互，即可生成并发布第一人称沉浸式漫游空间，供访客随时体验。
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
          你只需上传 GLB、GLTF 等格式的三维模型，即可在浏览器中完成场景配置、交互绑定与视角预览，生成可交付的第一人称漫游空间，并发布成独立作品分享给他人。
        </p>
      </div>
    </section>

    <!-- 核心功能 -->
    <section class="section alt">
      <div class="section-head">
        <span class="label">02 · 核心功能</span>
        <h2>从模型到可交付漫游空间的完整链路</h2>
      </div>
      <div class="features">
        <div class="feature">
          <div class="feature-icon">
            <span class="dot"></span>
          </div>
          <h3>场景编辑器</h3>
          <p>配置场景模型、HDR 环境贴图、灯光色调、节点显隐与初始视角，改动实时保存，所见即所得。</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <span class="dot"></span>
          </div>
          <h3>事件绑定</h3>
          <p>在模型节点或任意表面点位绑定弹窗、跳转或问答事件，让空间承载讲解、引导与互动。</p>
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
          <h3>一键发布</h3>
          <p>配置完成的漫游空间可一键发布为独立链接，随时分享给客户、同事与访客体验。</p>
        </div>
      </div>
    </section>

    <!-- 使用流程 -->
    <section class="section">
      <div class="section-head">
        <span class="label">03 · 使用流程</span>
        <h2>四步完成一个漫游空间</h2>
      </div>
      <ol class="steps">
        <li>
          <span class="step-num">1</span>
          <div class="step-body">
            <h4>上传模型</h4>
            <p>上传 GLB、GLTF 等格式的三维模型，或直接使用内置示例作品。</p>
          </div>
        </li>
        <li>
          <span class="step-num">2</span>
          <div class="step-body">
            <h4>配置场景</h4>
            <p>调整环境、灯光与初始视角，并为模型节点绑定事件交互。</p>
          </div>
        </li>
        <li>
          <span class="step-num">3</span>
          <div class="step-body">
            <h4>沉浸漫游</h4>
            <p>以第一人称走进场景自由行走，验证交互与视角的沉浸效果。</p>
          </div>
        </li>
        <li>
          <span class="step-num">4</span>
          <div class="step-body">
            <h4>发布分享</h4>
            <p>一键发布生成独立链接，随时随地分享给他人体验。</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- 关于我 -->
    <section class="section alt">
      <div class="section-head">
        <span class="label">04 · 关于我</span>
        <h2>独立开发者，用代码搭建沉浸空间</h2>
      </div>
      <div class="about-me">
        <div class="profile">
          <h3>noconfuse</h3>
          <p class="bio">
            多年独立开发者，专注 Web 三维可视化方向，相信三维模型的价值不止于「看」，更在于被走进、被体验。SpaceRoam 是我持续打磨的个人作品。
          </p>
          <div class="contact">
            <span class="contact-label">联系邮箱</span>
            <a class="contact-value" href="mailto:1192706763@qq.com">1192706763@qq.com</a>
          </div>
          <div class="contact">
            <span class="contact-label">微信</span>
            <span class="contact-value">扫码添加，密码重置 · 合作咨询</span>
          </div>
        </div>
        <div class="qr-card">
          <img :src="'/static/wechat-qr.png'" alt="作者微信二维码" />
          <p>扫码添加微信<br />密码重置 · 合作咨询</p>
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
  }
}

// ===== 核心功能 =====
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
  }
}

// ===== 关于我 =====
.about-me {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 32px;
  align-items: start;
}

.profile {
  padding: 32px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(15, 22, 41, 0.5);

  h3 {
    font-size: 22px;
    font-weight: 500;
    color: #fff;
    margin: 0 0 14px;
  }

  .bio {
    font-size: 14px;
    line-height: 1.8;
    color: rgba(230, 237, 247, 0.7);
    margin: 0 0 24px;
  }
}

.contact {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 13px;

  .contact-label {
    flex: none;
    width: 64px;
    color: rgba(230, 237, 247, 0.45);
    font-size: 12px;
  }

  .contact-value {
    color: #e6edf7;
    text-decoration: none;
  }

  a.contact-value:hover {
    color: #22d3ee;
  }
}

.qr-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(15, 22, 41, 0.5);

  img {
    width: 168px;
    height: 168px;
    border-radius: 8px;
    display: block;
  }

  p {
    margin: 0;
    font-size: 12px;
    line-height: 1.7;
    color: rgba(230, 237, 247, 0.55);
    text-align: center;
  }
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
  .steps,
  .about-me { grid-template-columns: 1fr; }
}
</style>

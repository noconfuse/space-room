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

    <!-- Hero：着色器背景 + 一句宣言 -->
    <section class="hero">
      <div class="hero-art" aria-hidden="true">
        <ShaderPlayer src="/static/glsl/city.glsl" preserve-drawing-buffer />
        <div class="hero-scrim"></div>
      </div>
      <div class="hero-inner">
        <span class="eyebrow">ABOUT · 关于 SpaceRoam</span>
        <h1>让模型被<span class="grad">走进</span>，<br />而不是被下载</h1>
        <p class="lede">城市、工厂等三维模型 → 第一人称沉浸式漫游空间<br />浏览器配置，一键发布，链接即作品。</p>
        <div class="cta">
          <router-link to="/" class="btn primary">浏览示例作品</router-link>
        </div>
      </div>
    </section>

    <!-- 01 · 问题 -->
    <section class="section">
      <div class="section-head reveal">
        <span class="label">01 · 问题</span>
        <h2>三维模型的价值，被「看」困住了</h2>
      </div>
      <div class="pains reveal">
        <div class="pain-card">
          <span class="pain-mark">
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </span>
          <h3>交付靠压缩包</h3>
          <p>模型沉睡在硬盘里，客户拿到的只是一堆文件</p>
        </div>
        <div class="pain-card">
          <span class="pain-mark">
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </span>
          <h3>演示靠软件</h3>
          <p>依赖专业建模软件，客户没有机会上手体验</p>
        </div>
        <div class="pain-card">
          <span class="pain-mark">
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </span>
          <h3>汇报靠截图</h3>
          <p>平面图片讲不出空间关系，说服力有限</p>
        </div>
      </div>
    </section>

    <!-- 02 · 核心功能 -->
    <section class="section alt">
      <div class="section-head reveal">
        <span class="label">02 · 核心功能</span>
        <h2>把「看」变成「走进去」</h2>
      </div>
      <div class="features reveal">
        <div class="feature">
          <div class="feature-icon">
            <svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.9-8.9 5.5 5.5 0 0 1 10.7-1.3A4 4 0 0 1 16 18H7Z" /><path d="M12 15v-5" /><path d="m9.5 12.5 2.5-2.5 2.5 2.5" /></svg>
          </div>
          <h3>上传即用</h3>
          <p>GLB / GLTF 拖入浏览器，即刻加载</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <svg viewBox="0 0 24 24"><path d="M4 8h10M18 8h2M4 16h2M10 16h10" /><circle cx="16" cy="8" r="2" /><circle cx="8" cy="16" r="2" /></svg>
          </div>
          <h3>场景编排</h3>
          <p>环境 · 灯光 · 视角，所见即所得</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <svg viewBox="0 0 24 24"><path d="M5 3l14 6-6 2-2 6L5 3Z" /><path d="M13 13l4 4" /></svg>
          </div>
          <h3>事件交互</h3>
          <p>弹窗 · 跳转 · 问答，绑定即互动</p>
        </div>
        <div class="feature">
          <div class="feature-icon">
            <svg viewBox="0 0 24 24"><path d="M9 15l6-6" /><path d="M10.5 7.5l1.2-1.2a4.5 4.5 0 0 1 6.4 6.4l-1.2 1.2" /><path d="M13.5 16.5l-1.2 1.2a4.5 4.5 0 0 1-6.4-6.4l1.2-1.2" /></svg>
          </div>
          <h3>一键发布</h3>
          <p>配置完成，一个链接即作品</p>
        </div>
      </div>
    </section>

    <!-- 03 · 优势 -->
    <section class="section">
      <div class="section-head reveal">
        <span class="label">03 · 优势</span>
        <h2>从「交付文件」到「交付体验」</h2>
      </div>
      <div class="compare reveal">
        <div class="compare-col old">
          <div class="compare-head">
            <span class="compare-tag">传统方式</span>
            <span class="compare-sub">交付物：文件</span>
          </div>
          <ul>
            <li>
              <span class="check no"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></span>
              压缩包交付
            </li>
            <li>
              <span class="check no"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></span>
              依赖桌面软件
            </li>
            <li>
              <span class="check no"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></span>
              静态截图
            </li>
            <li>
              <span class="check no"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></span>
              一次性演示
            </li>
          </ul>
        </div>
        <div class="vs" aria-hidden="true">VS</div>
        <div class="compare-col new">
          <div class="compare-head">
            <span class="compare-tag">SpaceRoam</span>
            <span class="compare-sub">交付物：体验</span>
          </div>
          <ul>
            <li>
              <span class="check yes"><svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" /></svg></span>
              一个链接交付
            </li>
            <li>
              <span class="check yes"><svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" /></svg></span>
              浏览器即开即用
            </li>
            <li>
              <span class="check yes"><svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" /></svg></span>
              第一人称沉浸
            </li>
            <li>
              <span class="check yes"><svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" /></svg></span>
              随时可再访
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 04 · 流程 -->
    <section class="section alt">
      <div class="section-head reveal">
        <span class="label">04 · 流程</span>
        <h2>四步，完成一个漫游空间</h2>
      </div>
      <ol class="steps reveal">
        <li class="step">
          <span class="step-num">1</span>
          <h4>上传模型</h4>
          <p>GLB / GLTF，或直接使用内置示例</p>
        </li>
        <li class="step">
          <span class="step-num">2</span>
          <h4>配置场景</h4>
          <p>环境灯光视角，绑定事件交互</p>
        </li>
        <li class="step">
          <span class="step-num">3</span>
          <h4>沉浸漫游</h4>
          <p>第一人称走进场景，验证效果</p>
        </li>
        <li class="step">
          <span class="step-num">4</span>
          <h4>发布分享</h4>
          <p>生成独立链接，随时分享体验</p>
        </li>
      </ol>
    </section>

    <!-- 05 · 关于我 -->
    <section class="section">
      <div class="section-head reveal">
        <span class="label">05 · 关于我</span>
        <h2>独立开发者，用代码搭建沉浸空间</h2>
      </div>
      <div class="about-me reveal">
        <div class="profile">
          <h3>noconfuse</h3>
          <p class="bio">
            独立开发者，专注 Web 三维可视化。相信模型的价值不止于「看」，更在于被走进、被体验。SpaceRoam 是我持续打磨的个人作品。
          </p>
          <div class="contact">
            <span class="contact-label">联系邮箱</span>
            <a class="contact-value" href="mailto:1192706763@qq.com">1192706763@qq.com</a>
          </div>
          <div class="contact">
            <span class="contact-label">微信</span>
            <span class="contact-value">扫码添加 · 密码重置 · 合作咨询</span>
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
import { onMounted, onBeforeUnmount } from 'vue';
import { ShaderPlayer } from 'vue-shadertoy-player';

// 滚动渐显：进入视口时添加 .in 类
let observer = null;
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<style lang="scss" scoped>
$bg: #050816;
$text: #e6edf7;
$accent: #22d3ee;
$accent2: #4948ff;

.about {
  height: 100%;
  overflow-y: auto;
  background:
    radial-gradient(ellipse at 20% 0%, rgba(34, 211, 238, 0.10) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 30%, rgba(73, 72, 255, 0.08) 0%, transparent 50%),
    $bg;
  color: $text;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

// 滚动渐显
.reveal {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.7s ease, transform 0.7s ease;

  &.in {
    opacity: 1;
    transform: none;
  }
}

// ===== Header =====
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
  background: linear-gradient(135deg, $accent, $accent2);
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
    &:hover { color: $accent; }
    &.active { color: $accent; }
  }
}

// ===== Hero =====
.hero {
  position: relative;
  height: 560px;
  min-height: 560px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #070c1c;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.hero-art {
  position: absolute;
  inset: 0;
}

.hero-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 40%, transparent 0%, rgba(5, 8, 22, 0.35) 100%),
    linear-gradient(180deg, rgba(5, 8, 22, 0.45) 0%, rgba(5, 8, 22, 0.25) 40%, rgba(5, 8, 22, 0.85) 100%);
  pointer-events: none;
}

.hero-inner {
  position: relative;
  z-index: 2;
  max-width: 820px;
  padding: 0 32px;
  text-align: center;
  pointer-events: none; // 让鼠标穿透到 canvas，Shader 可响应交互

  .btn {
    pointer-events: auto;
  }
}

.eyebrow {
  display: inline-block;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: $accent;
  margin-bottom: 24px;
  padding: 4px 12px;
  border: 1px solid rgba(34, 211, 238, 0.3);
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.06);
}

.hero h1 {
  font-size: clamp(38px, 5.5vw, 60px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.15;
  margin-bottom: 24px;
  color: #f4f7fb;
}

.grad {
  background: linear-gradient(135deg, $accent, $accent2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.lede {
  font-size: 16px;
  line-height: 1.8;
  color: rgba(230, 237, 247, 0.62);
  margin-bottom: 40px;
}

.cta {
  display: flex;
  justify-content: center;
  gap: 14px;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 11px 24px;
  font-size: 14px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.15s;

  &.primary {
    background: $accent;
    color: $bg;

    &:hover {
      background: #67e8f9;
      box-shadow: 0 8px 24px rgba(34, 211, 238, 0.3);
    }
  }
}

// ===== Section 通用 =====
.section {
  position: relative;
  max-width: 1120px;
  margin: 0 auto;
  padding: 88px 32px;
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
    color: $accent;
    margin-bottom: 14px;
    text-transform: uppercase;
  }

  h2 {
    font-size: clamp(24px, 3vw, 32px);
    font-weight: 500;
    letter-spacing: -0.02em;
    color: #fff;
    line-height: 1.3;
  }
}

// ===== 01 问题 =====
.pains {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.pain-card {
  position: relative;
  padding: 32px 28px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  background: rgba(10, 14, 30, 0.6);
  filter: saturate(0.55);

  h3 {
    font-size: 16px;
    font-weight: 500;
    color: rgba(230, 237, 247, 0.85);
    margin: 20px 0 8px;
  }

  p {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(230, 237, 247, 0.45);
  }
}

.pain-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(248, 113, 113, 0.1);
  border: 1px solid rgba(248, 113, 113, 0.35);
  color: rgba(248, 113, 113, 0.85);

  svg {
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
  }
}

// ===== 02 核心功能 =====
.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.feature {
  position: relative;
  padding: 30px 28px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(15, 22, 41, 0.5);
  transition: all 0.25s;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 28px;
    right: 28px;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.5), transparent);
    opacity: 0;
    transition: opacity 0.25s;
  }

  &:hover {
    border-color: rgba(34, 211, 238, 0.3);
    transform: translateY(-3px);
    background: rgba(16, 26, 50, 0.6);

    &::before {
      opacity: 1;
    }

    .feature-icon svg {
      stroke: #67e8f9;
    }
  }

  h3 {
    font-size: 17px;
    font-weight: 500;
    color: #fff;
    margin: 18px 0 8px;
  }

  p {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(230, 237, 247, 0.55);
  }
}

.feature-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.12), rgba(73, 72, 255, 0.12));
  border: 1px solid rgba(34, 211, 238, 0.3);
  color: $accent;

  svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: stroke 0.25s;
  }
}

// ===== 03 对比优势 =====
.compare {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 24px;
  align-items: center;
}

.compare-col {
  padding: 28px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(15, 22, 41, 0.5);

  &.old {
    opacity: 0.75;
  }

  &.new {
    border-color: rgba(34, 211, 238, 0.35);
    box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.12), 0 20px 60px rgba(34, 211, 238, 0.08);
    background: linear-gradient(180deg, rgba(15, 22, 41, 0.75), rgba(10, 18, 38, 0.75));
  }

  ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  li {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 14px;
    color: rgba(230, 237, 247, 0.8);
  }
}

.compare-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 22px;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.compare-tag {
  font-size: 16px;
  font-weight: 600;
  color: rgba(230, 237, 247, 0.55);
}

.compare-col.new .compare-tag {
  background: linear-gradient(135deg, $accent, $accent2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.compare-sub {
  font-size: 12px;
  color: rgba(230, 237, 247, 0.4);
}

.check {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;

  svg {
    width: 12px;
    height: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &.no {
    background: rgba(248, 113, 113, 0.1);
    border: 1px solid rgba(248, 113, 113, 0.35);
    color: rgba(248, 113, 113, 0.85);
  }

  &.yes {
    background: rgba(34, 211, 238, 0.12);
    border: 1px solid rgba(34, 211, 238, 0.4);
    color: $accent;
    box-shadow: 0 0 12px rgba(34, 211, 238, 0.25);
  }
}

.vs {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: $bg;
  background: linear-gradient(135deg, $accent, $accent2);
  box-shadow: 0 0 24px rgba(34, 211, 238, 0.35);
}

// ===== 04 流程 =====
.steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.step {
  position: relative;
  padding: 28px 24px 26px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(15, 22, 41, 0.5);
  transition: all 0.25s;

  &:hover {
    border-color: rgba(34, 211, 238, 0.3);
    transform: translateY(-3px);
  }

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 44px;
    right: -14px;
    width: 12px;
    height: 1px;
    background: rgba(34, 211, 238, 0.35);
  }

  h4 {
    font-size: 15px;
    font-weight: 500;
    color: #fff;
    margin: 16px 0 6px;
  }

  p {
    font-size: 13px;
    line-height: 1.65;
    color: rgba(230, 237, 247, 0.55);
  }
}

.step-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, $accent, $accent2);
  color: $bg;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 0 16px rgba(34, 211, 238, 0.25);
}

// ===== 05 关于我 =====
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
    color: $text;
    text-decoration: none;
  }

  a.contact-value:hover {
    color: $accent;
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
  &:hover { color: $accent; }
}

@media (max-width: 900px) {
  .pains,
  .steps { grid-template-columns: repeat(2, 1fr); }
  .compare { grid-template-columns: 1fr; }
  .vs { width: 36px; height: 36px; margin: 0 auto; }
  .step:not(:last-child)::after { display: none; }
}

@media (max-width: 768px) {
  .hero { height: 520px; min-height: 520px; }
  .hero h1 { font-size: 34px; }
  .section { padding: 64px 24px; }
  .features,
  .about-me,
  .pains,
  .steps { grid-template-columns: 1fr; }
  .compare-col { padding: 22px; }
  .compare-head { flex-direction: column; gap: 6px; }
}
</style>

/**
 * PawFam 设计规范（摘要）
 *
 * 【重要】组件内可用的变量 / mixin 必须写在根目录 uni.scss
 * （HBuilderX 不会把 @import 的变量注入到 vue 组件）
 *
 * styles/tokens.scss、styles/mixins.scss 供 App.vue 的 base.scss 使用，
 * 修改设计值时请同步更新 uni.scss。
 *
 * ---------- 品牌色 ----------
 * $paw-brand / $brand           #1EB3FF
 * $paw-brand-dark / $brand-dark #0A9AE6
 * $paw-text / $text             #1A2B3A
 * $paw-muted / $muted
 * $paw-bg                       #F7FBFF
 *
 * ---------- Mixin ----------
 * @include paw-btn-primary;
 * @include paw-btn-ghost;
 * @include paw-input-field;
 * @include paw-glass;
 * @include paw-sheet;
 * @include paw-chip / paw-chip-active;
 *
 * ---------- 工具类（App.vue → base.scss） ----------
 * .paw-btn / .paw-btn2 / .paw-page / .paw-chip / .paw-tag
 */

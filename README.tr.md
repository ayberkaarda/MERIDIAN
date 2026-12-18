<div align="center">

# MERIDIAN

**Dünya üzerinde gün doğumuyla başlayan, kaydırarak ilerlediğiniz bir 3B uzay yolculuğu. Üç yörünge düzenini keşfedin ve uzay aracının parçalarını yakından inceleyin.**

[English](README.md) | Türkçe

[![CI](https://github.com/ayberkaarda/MERIDIAN/actions/workflows/ci.yml/badge.svg)](https://github.com/ayberkaarda/MERIDIAN/actions/workflows/ci.yml)
[![Lisans MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<img src="docs/screenshots/departure-earth-desktop.png" alt="MERIDIAN masaüstü açılış ekranında Dünya üzerinde gün doğumu" width="900">

</div>

> **İlk tur** · **Enter the Mission** ile yörünge sistemine geçin. **Orbit 02** seçeneğini inceleyin, ardından **Resume Journey** ile kaldığınız yerden devam edin.

**Öne çıkanlar**

- **Kesintisiz sahne** · Dünya, yörünge sistemi ve uzay aracı [tek bir canvas](components/canvas/SceneRoot.tsx) üzerinde çizilir. [Kamera rotası](components/canvas/cameraPath.ts) ekranın yönüne göre değişir.
- **Dünya’nın aydınlatması** · [Dünya’nın yüzeyini çizen shader](shaders/planet.frag) yüzey ayrıntılarını, bulutları ve şehir ışıklarını birleştirir. Doku yüklenirken aynı sahneden alınan bir kare görünür.

## Demo

<img src="docs/screenshots/demo.webp" alt="Kamera uzay aracından kenetlenme halkasına ve radyatör panellerine yaklaşır, ardından ilk konumuna döner" width="900">

Tarayıcı kaydında Arrival bölümündeki **Docking Ring** ve **Radiator Array** sırayla seçiliyor. **Resume Journey** ile kamera ilk konumuna dönüyor.

## Özellikler

- **Bölümler** · Üst çubuktan veya mobil menüden Departure, Transit, Arrival ve Return bölümlerine geçin.
- **Yörünge sistemi** · **Orbit 01–03** seçeneklerinden birini seçip yörüngenin görevini okuyun.
- **Uzay aracı** · **Radiator Array**, **Docking Ring** veya **Main Bus** ile bir parçaya odaklanın. Seçimi kaldırmak için aynı parçayı tekrar seçin.
- **Erişilebilirlik** · Klavye veya dokunmatik ekran kullanın. Azaltılmış hareket açıkken kamera doğrudan seçilen konuma geçer.

## Mimari

```mermaid
flowchart LR
  Scroll["Kaydırma<br/>Lenis · GSAP"] --> State["Zustand"]
  UI["İnceleme kontrolleri<br/>React"] --> State
  State --> Camera["Kamera<br/>React Three Fiber"]
  Camera --> Scene["3B sahne<br/>Three.js · GLSL"]
  Camera --> Labels["Ekran etiketleri<br/>HTML · SVG"]
```

[Kaydırma kancaları](hooks/) [ortak durumu](store/) günceller. [Kamera denetleyicisi](components/canvas/CameraRig.tsx) etkin bölümü ve seçimi okur. Uzay aracının parçalarını ekran koordinatlarına dönüştürerek etiketlerin modeli takip etmesini sağlar.

## Ekran görüntüleri

Görüntüler Chromium’da masaüstü için **1440 × 900**, mobil için **390 × 844** ekran boyutunda alındı. Mobil görüntülerde 2× piksel yoğunluğu kullanıldı.

### Yörünge sistemi

Turuncu çizgi **Orbit 02** yörüngesini gösterir. Diğer iki yörünge de karşılaştırma için görünür kalır.

![Masaüstünde ikinci yörüngenin seçili olduğu yörünge sistemi](docs/screenshots/transit-orbit-02-desktop.png)

### Kenetlenme halkası

Halka, uzay aracının ön kısmından hafifçe ayrılır. Bir çizgi seçili parçayı açıklamasına bağlar.

![Masaüstünde kenetlenme halkası incelemesi](docs/screenshots/arrival-docking-ring-desktop.png)

### Mobil

Soldan sağa açılış sahnesi, **Orbit 02** ve **Docking Ring** görünümleri.

<p align="center">
  <img src="docs/screenshots/departure-earth-mobile.png" width="260" alt="MERIDIAN mobil açılış ekranında Dünya üzerinde gün doğumu" />
  <img src="docs/screenshots/transit-orbit-02-mobile.png" width="260" alt="Mobilde ikinci yörüngenin seçili olduğu yörünge sistemi" />
  <img src="docs/screenshots/arrival-docking-ring-mobile.png" width="260" alt="Mobilde kenetlenme halkası incelemesi" />
</p>

## Teknoloji yığını

| Bileşen | Dizin | Teknolojiler |
| --- | --- | --- |
| Uygulama | [`app/`](app/) | Next.js 16.5 App Router, React 19.3, TypeScript 6 |
| 3D | [`components/canvas/`](components/canvas/) | Three.js r187, React Three Fiber, Drei, postprocessing |
| Hareket | [`hooks/`](hooks/) | GSAP, Lenis, Framer Motion |
| Durum ve stil | [`store/`](store/), [`styles/`](styles/) | Zustand, CSS, Tailwind CSS 4 |
| Doğrulama | [`e2e/`](e2e/) | Playwright, axe-core, ESLint, Lighthouse CI |

## Hızlı başlangıç

**Node.js 26.15.1 LTS** ve **pnpm 12.30.1** kullanın. Ortam değişkeni veya API anahtarı gerekmez.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

[localhost:3000](http://localhost:3000) adresini açın.

### Üretim derlemesi

```bash
pnpm build
pnpm start
```

## Testleri çalıştırma

```bash
pnpm lint
pnpm typecheck
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright, masaüstü ve mobil görünümleri hem normal hem azaltılmış hareketle sınar. Gerektiğinde üretim sunucusunu başlatır. CI dışında açık bir sunucuyu da kullanabilir. Her yapılandırmada on bölüm olmak üzere toplam 40 görsel referans vardır. Karşılaştırmalarda tutarlılık için hareketli canvas gizlenir. Yukarıdaki görüntüler ise çalışan 3B sahneden alınmıştır.

## CI

- **[CI](.github/workflows/ci.yml)** · Pull request açıldığında ve `main` dalına kod gönderildiğinde lint, tip kontrolü ve üretim derlemesi çalışır.
- **[Lighthouse CI](.github/workflows/lighthouse.yml)** · Pull request açıldığında mobil sayfa üç kez ölçülür ve sonuçlar [proje eşikleriyle](lighthouserc.json) karşılaştırılır.

## Proje yapısı

```text
app/                    App Router girişleri ve sayfa düzeni
components/canvas/      3D sahne, kamera, geometri ve efektler
components/sections/    Sayfa bölümleri ve inceleme kontrolleri
components/ui/          Ortak arayüz öğeleri
data/                   Metinler, inceleme açıklamaları ve içerik
hooks/ lib/ store/      Ortak davranışlar ve uygulama durumu
styles/ shaders/        Stiller ve shader kaynakları
e2e/                    Tarayıcı testleri ve görsel referanslar
public/textures/        Dünya haritaları, sabit kareler ve kaynaklar
docs/screenshots/       Ekran görüntüleri ve hareketli demo
```

## Lisans

[MIT](LICENSE) © 2026 Ayberk Arda. Üçüncü taraf bağımlılıklar kendi lisanslarını korur.

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslı Dünya haritaları [Solar System Scope](https://www.solarsystemscope.com/textures/) tarafından hazırlanmıştır. 3B sahne ve yedek görseller için yapılan uyarlamalar [doku bilgilerinde](public/textures/credits.txt) açıklanmıştır.

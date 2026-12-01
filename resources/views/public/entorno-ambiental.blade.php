<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Conoce el entorno de la Reserva Natural Municipal Cerro Munchique–Los Tigres y su importancia para el agua y las aves de Santander de Quilichao.">
  <title>Entorno Ambiental | BioAves Quilichao</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="{{ asset('css/styles.css') }}">
  <link rel="stylesheet" href="{{ asset('css/entorno-ambiental.css') }}">
</head>
<body class="ea-page">
  @php
    $environmentVideos = [
      [
        'file' => 'C0719.MP4',
        'title' => 'Arroyo entre rocas cubiertas de musgo',
        'description' => 'Primer plano de una corriente que avanza lentamente entre piedras, hojas y vegetación húmeda.',
      ],
      [
        'file' => 'C0722.MP4',
        'title' => 'Agua deslizándose por la roca',
        'description' => 'Detalle del agua formando una pequeña caída sobre una superficie rocosa rodeada por plantas.',
      ],
      [
        'file' => 'VID_20220605_083901.mp4',
        'title' => 'Señal de la reserva natural',
        'description' => 'Registro del letrero de la Reserva Natural Municipal Cerro Munchique–Los Tigres y su mensaje de conservación.',
      ],
      [
        'file' => 'VID_20220605_084131.mp4',
        'title' => 'Bosque montañoso entre la niebla',
        'description' => 'Vista amplia de las laderas cubiertas de bosque mientras las nubes bajas atraviesan el paisaje.',
      ],
      [
        'file' => 'VID_20220605_092327.mp4',
        'title' => 'Documentación del paisaje',
        'description' => 'Una cámara registra el relieve y la vegetación de Munchique como parte del recorrido audiovisual.',
      ],
      [
        'file' => 'VID_20220605_114606.mp4',
        'title' => 'Árboles maduros del bosque húmedo',
        'description' => 'Recorrido junto a grandes troncos cubiertos de musgo, helechos y otras plantas del bosque.',
      ],
      [
        'file' => 'VID_20220605_121213_HSR_120.mp4',
        'title' => 'Cascada entre vegetación densa',
        'description' => 'El agua desciende por varios niveles de roca en medio de un corredor de vegetación abundante.',
      ],
      [
        'file' => 'VID_20220605_131518.mp4',
        'title' => 'Gran pared de agua y musgo',
        'description' => 'Una caída amplia recorre la pared rocosa y mantiene húmedas las plantas que crecen a su alrededor.',
      ],
      [
        'file' => 'VID_20220605_142659.mp4',
        'title' => 'Anfibio del sotobosque',
        'description' => 'Acercamiento a un pequeño anfibio observado durante el recorrido por el interior de la reserva.',
      ],
      [
        'file' => 'VID_20261012_084020.mp4',
        'title' => 'Raíces y cavidades de un árbol antiguo',
        'description' => 'Exploración vertical de las raíces, uniones y espacios interiores formados en un árbol de gran tamaño.',
      ],
      [
        'file' => 'VID_20261012_092245.mp4',
        'title' => 'Bosque cubierto por niebla',
        'description' => 'La neblina envuelve árboles altos, lianas y hojas, mostrando la humedad característica del entorno.',
      ],
      [
        'file' => 'VID_20261012_093008.mp4',
        'title' => 'Quebrada en el interior del bosque',
        'description' => 'Vista del canal rocoso por donde corre el agua, rodeado por vegetación y niebla durante el recorrido.',
      ],
      [
        'file' => 'VID_20261012_093035.mp4',
        'title' => 'Agua entre las rocas del cauce',
        'description' => 'Acercamiento al flujo de una quebrada mientras atraviesa piedras, ramas y materia vegetal.',
      ],
      [
        'file' => 'VID_20261012_095439.mp4',
        'title' => 'Corriente sobre piedras del bosque',
        'description' => 'El agua baja entre rocas oscuras cubiertas de musgo y hojas mojadas del sotobosque.',
      ],
      [
        'file' => 'VID_20261012_103213.mp4',
        'title' => 'Cascada rodeada por helechos y palmas',
        'description' => 'Vista completa de una caída de varios niveles enmarcada por la vegetación del bosque húmedo.',
      ],
      [
        'file' => 'VID_20261012_103221.mp4',
        'title' => 'Descenso del agua sobre la roca',
        'description' => 'Recorrido cercano por los distintos hilos de agua que se distribuyen sobre una pared rocosa.',
      ],
      [
        'file' => 'VID_20261012_105358.mp4',
        'title' => 'Hongo entre musgos y helechos',
        'description' => 'Detalle de un pequeño hongo anaranjado que crece en un sector húmedo y cubierto de musgo.',
      ],
      [
        'file' => 'VID_20261012_112920.mp4',
        'title' => 'Lluvia y escorrentía en la montaña',
        'description' => 'La lluvia cae sobre una ladera rocosa y forma múltiples corrientes entre el musgo y las plantas.',
      ],
      [
        'file' => 'VID_20261012_115446.mp4',
        'title' => 'Grupo de hongos amarillos',
        'description' => 'Acercamiento a varios hongos de sombrero amarillo que emergen de la madera húmeda del bosque.',
      ],
      [
        'file' => 'VID_20261128_125337.mp4',
        'title' => 'Interior de un árbol de grandes raíces',
        'description' => 'La cámara recorre desde abajo las raíces y cavidades que forman la estructura de un árbol maduro.',
      ],
    ];

    $environmentPhotos = [
      '1795886897756.jpg',
      '1795886897765.jpg',
      '1795886897776.jpg',
      '1795886897783.jpg',
      '1795886897806.jpg',
      '1795886897819.jpg',
      '1795886897831.JPG',
      '1795886897845.JPG',
      '1795886897859.JPG',
      '1795886897878.JPG',
      '1795888140368.jpg',
      '1795888140389.jpg',
      '1795888140407.jpg',
      '1795888140425.jpg',
      '1795888140443.jpg',
      'DSC07877.JPG',
      'DSC08122_1.JPG',
      'PSX_20220606_132632.jpg',
      'PSX_20220606_133106.jpg',
      'PSX_20220606_133409.jpg',
      'PSX_20220606_133852.jpg',
      'PSX_20220606_134012.jpg',
      'PSX_20220606_134439.jpg',
      'PSX_20220606_134711.jpg',
      'PSX_20220606_134744.jpg',
      'PSX_20220606_134911.jpg',
      'PSX_20220606_135007.jpg',
      'PSX_20220606_135127.jpg',
      'PSX_20220606_135203.jpg',
      'PSX_20220606_135317.jpg',
    ];
  @endphp

  @include('partials.header')

  <main>
    <section class="ea-hero" aria-labelledby="ea-title">
      <img class="ea-hero-image" src="{{ asset('munchique/munchique david/fotos/DSC07877.JPG') }}" alt="Bosque montañoso cubierto por neblina en Munchique">
      <div class="ea-hero-shade"></div>
      <div class="ea-container ea-hero-content">
        <p class="ea-eyebrow">Reserva Natural Municipal · Cerro Munchique–Los Tigres</p>
        <h1 id="ea-title">Entorno Ambiental</h1>
        <p class="ea-hero-copy">En la zona alta de Munchique, el bosque protege nacimientos y corrientes de agua que alimentan la cuenca del río Quilichao. Entre agua, niebla y vegetación, las aves encuentran alimento, refugio y caminos naturales para desplazarse.</p>
        <div class="ea-actions">
          <a class="ea-button ea-button-primary" href="#nacimiento">Explorar el nacimiento del agua <span aria-hidden="true">↓</span></a>
          <a class="ea-button ea-button-ghost" href="#videos">Ver registros en video <span aria-hidden="true">▶</span></a>
        </div>
        <ul class="ea-tags" aria-label="Características del entorno">
          <li>Bosque húmedo</li>
          <li>Agua y niebla</li>
          <li>Refugio de aves</li>
        </ul>
      </div>
    </section>

    <section class="ea-section ea-origin" id="nacimiento" aria-labelledby="ea-origin-title">
      <div class="ea-container ea-origin-grid">
        <figure class="ea-feature-image">
          <img src="{{ asset('munchique/munchique david/fotos/PSX_20220606_134439.jpg') }}" alt="Caída de agua entre rocas y vegetación de Munchique" loading="lazy">
          <figcaption>El agua recorre el bosque y conecta la montaña con la cuenca del río Quilichao.</figcaption>
        </figure>
        <div class="ea-copy-block">
          <p class="ea-kicker">Zona de nacimiento y recarga hídrica</p>
          <h2 id="ea-origin-title">Donde el bosque se vuelve agua</h2>
          <p>La vegetación de Munchique ayuda a captar la humedad, proteger el suelo y mantener las corrientes que descienden desde la montaña. Cada raíz, roca cubierta de musgo y franja de bosque contribuye a conservar este ciclo.</p>
          <p>Para las aves, cuidar el agua también significa conservar los insectos, frutos, semillas y espacios de descanso que forman parte de su vida diaria.</p>
          <div class="ea-note">
            <span class="ea-note-icon" aria-hidden="true">💧</span>
            <p><strong>Una misma red de vida:</strong> bosque, agua y aves dependen unos de otros. Si el entorno se conserva, las especies tienen más oportunidades de alimentarse, reproducirse y desplazarse.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="ea-section ea-birds" aria-labelledby="ea-birds-title">
      <div class="ea-container">
        <div class="ea-section-heading">
          <p class="ea-kicker">Un hábitat que sostiene la vida</p>
          <h2 id="ea-birds-title">¿Por qué Munchique es importante para las aves?</h2>
          <p>El bosque no es solo el paisaje que rodea a las aves: es el sistema que les permite vivir.</p>
        </div>
        <div class="ea-benefits">
          <article class="ea-benefit">
            <span aria-hidden="true">💦</span>
            <h3>Agua disponible</h3>
            <p>Quebradas y pequeños cursos de agua ofrecen zonas para beber, bañarse y encontrar alimento.</p>
          </article>
          <article class="ea-benefit">
            <span aria-hidden="true">🌳</span>
            <h3>Refugio y reproducción</h3>
            <p>La diversidad de árboles, ramas y sotobosque crea lugares para descansar, ocultarse y anidar.</p>
          </article>
          <article class="ea-benefit">
            <span aria-hidden="true">🪶</span>
            <h3>Alimento y conectividad</h3>
            <p>Flores, frutos, semillas e insectos sostienen a distintas especies y el bosque les permite moverse con mayor seguridad.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="ea-section ea-video-section" id="videos" aria-labelledby="ea-videos-title">
      <div class="ea-container">
        <div class="ea-section-heading ea-heading-light">
          <p class="ea-kicker">Registros del territorio</p>
          <h2 id="ea-videos-title">Munchique en movimiento</h2>
          <p>Los 20 registros documentan la reserva, el recorrido del agua y la vegetación que protege el hábitat de las aves. Ningún video se descarga hasta que selecciones “Ver video”.</p>
        </div>
        <div class="ea-video-grid">
          @foreach ($environmentVideos as $video)
            <article class="ea-video-card">
              <div class="ea-video-stage" data-video-container>
                <span class="ea-video-icon" aria-hidden="true">▶</span>
                <p>Video disponible bajo demanda</p>
                <button
                  class="ea-video-load"
                  type="button"
                  data-video-src="{{ asset('munchique/munchique david/'.$video['file']) }}"
                  data-video-label="{{ $video['title'] }}"
                >Ver video</button>
              </div>
              <div class="ea-video-copy">
                <p class="ea-video-number">Registro {{ str_pad((string) $loop->iteration, 2, '0', STR_PAD_LEFT) }} de 20</p>
                <h3>{{ $video['title'] }}</h3>
                <p>{{ $video['description'] }}</p>
              </div>
            </article>
          @endforeach
        </div>
      </div>
    </section>

    <section class="ea-section ea-gallery-section" aria-labelledby="ea-gallery-title">
      <div class="ea-container">
        <div class="ea-section-heading">
          <p class="ea-kicker">Galería del entorno</p>
          <h2 id="ea-gallery-title">30 miradas a un mismo ecosistema</h2>
          <p>La colección fotográfica completa muestra los paisajes, el agua y la biodiversidad registrados en Munchique. Selecciona una imagen para verla en tamaño completo.</p>
        </div>
        <div class="ea-gallery">
          @foreach ($environmentPhotos as $photo)
            @php
              $photoClass = $loop->iteration % 10 === 1
                ? 'ea-gallery-wide'
                : ($loop->iteration % 13 === 0 ? 'ea-gallery-tall' : '');
            @endphp
            <figure class="{{ $photoClass }}" data-environment-photo>
              <a href="{{ asset('munchique/munchique david/fotos/'.$photo) }}" target="_blank" rel="noopener" aria-label="Abrir fotografía {{ $loop->iteration }} en tamaño completo">
                <img
                  src="{{ asset('munchique/munchique david/fotos/'.$photo) }}"
                  alt="Registro fotográfico {{ $loop->iteration }} del entorno natural de Munchique"
                  loading="lazy"
                  decoding="async"
                >
              </a>
              <figcaption>Fotografía {{ str_pad((string) $loop->iteration, 2, '0', STR_PAD_LEFT) }} de 30</figcaption>
            </figure>
          @endforeach
        </div>
      </div>
    </section>

    <section class="ea-section ea-conservation" aria-labelledby="ea-care-title">
      <div class="ea-container ea-conservation-card">
        <div>
          <p class="ea-kicker">Conservar el origen</p>
          <h2 id="ea-care-title">Proteger el bosque es proteger el agua y las aves</h2>
          <p>Evitar la tala, la caza y la contaminación ayuda a conservar la red natural que nace en la montaña. Una visita responsable observa sin alterar, se lleva sus residuos y respeta la tranquilidad de la fauna.</p>
        </div>
        <a class="ea-button ea-button-primary" href="{{ route('guia-ambiental') }}">Ver Guía Ambiental <span aria-hidden="true">→</span></a>
      </div>
      <p class="ea-credit">Material audiovisual aportado al repositorio por el equipo del proyecto. La autoría individual y la fecha exacta de algunos registros están pendientes de documentación.</p>
    </section>
  </main>

  @include('partials.footer')
  <script src="{{ asset('js/app.js') }}"></script>
  <script src="{{ asset('js/entorno-ambiental.js') }}"></script>
</body>
</html>

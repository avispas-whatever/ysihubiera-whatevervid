# Jugadas en primera persona (prueba)

Recrea una jugada famosa en 3D vista desde los ojos del jugador. Primera prueba: el gol de Messi al Athletic, final de Copa 2015 (min. 20).
Sin caras reconocibles, escudos ni imágenes de la retransmisión.

- `play.py`: la jugada (recorrido, toques, defensas y remate). Para otra jugada, se cambia este archivo.
- `human.py`, `anim.py`: jugadores y movimiento. `scene.py`: estadio, cámara y render. `sound.py`: sonido.

## Datos que respeta
Empieza en la banda derecha, nada más pasar el medio campo; se va de Balenziaga, Beñat, Rico y Laporte, en ese orden; remata con la izquierda al palo corto.
Unos 55 m en 11,4 s y punta de 31,4 km/h (Sportskeeda, Bleacher Report, Público, Il Post; consultado el 25-12-2026).
Las posiciones exactas entre esos puntos son una aproximación.

## Preparar y renderizar
    python3.13 -m venv v && v/bin/pip install bpy==5.1.2 numpy scipy pillow
    mkdir -p ~/w/a && cd ~/w/a
    git clone --depth 1 https://github.com/makehumancommunity/mpfb2 mpfb      # cuerpos, CC0
    # movimiento: CMU mocap, en ~/w/a/bvh: 09_01, 10_05 y 16_35 (github.com/una-dinosauria/cmu-mocap)
    EXPO=-2.2 v/bin/python scene.py salida "range(372)" 540 6    # carpeta, fotogramas, ancho, muestras
    v/bin/python sound.py sonido.wav
Con `VIEW=mate` la cámara va en un compañero que corre al lado (mejor que los ojos del goleador: se ve la jugada entera).
Unos 6 s por fotograma a 540 px con 4 núcleos.

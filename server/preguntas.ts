import type { CatId } from '../shared/categorias'
// dificultad | pregunta | correcta | tres incorrectas
const T: Record<CatId, string> = {
ia: `1|¿Qué significan las siglas GPT?|Transformador generativo preentrenado|Procesador gráfico de texto|Protocolo general de tareas|Programa guiado por turnos
2|¿Qué matemático propuso en 1950 el "juego de la imitación" para evaluar si una máquina piensa?|Alan Turing|John von Neumann|Kurt Gödel|Claude Shannon
2|¿Qué programa venció al campeón de go Lee Sedol en 2016?|AlphaGo|Deep Blue|Watson|Stockfish
1|¿Qué computadora de IBM derrotó a Garri Kaspárov en 1997?|Deep Blue|Watson|Eniac|HAL 9000
2|¿Cómo se llama cuando un modelo de lenguaje inventa datos con total seguridad?|Alucinación|Sobreajuste|Regresión|Compilación
3|¿Cómo se titula el artículo de 2017 que presentó la arquitectura Transformer?|Attention Is All You Need|Deep Residual Learning|Playing Atari|Generative Adversarial Nets
2|¿Qué es un "token" para un modelo de lenguaje?|Un fragmento de texto que procesa como unidad|Una moneda para pagar consultas|Una contraseña de acceso|Una copia de seguridad
2|¿Qué tipo de aprendizaje usa premios y castigos para entrenar a un agente?|Por refuerzo|Supervisado|Por transferencia|Por lotes
3|¿En qué universidad se celebró en 1956 el taller que dio nombre a la inteligencia artificial?|Dartmouth|Stanford|Oxford|Princeton
1|¿En qué se inspiran las redes neuronales artificiales?|En las neuronas del cerebro|En las redes de pesca|En las telarañas|En el sistema solar
2|¿Qué es el sobreajuste (overfitting)?|Memorizar los datos de entrenamiento y fallar con datos nuevos|Usar demasiada electricidad|Entrenar con muy pocas capas|Responder demasiado lento
2|¿Qué componente de hardware se volvió esencial para entrenar redes profundas?|La GPU|El lector óptico|La tarjeta de sonido|El disco magnético
3|¿Qué chatbot creado por Joseph Weizenbaum en los años 60 imitaba a un psicoterapeuta?|ELIZA|PARRY|SHRDLU|Clippy
2|¿Qué sistema de DeepMind predice la estructura de las proteínas?|AlphaFold|AlphaZero|Gemini|Gato
3|¿Qué algoritmo ajusta los pesos de una red propagando el error hacia atrás?|Retropropagación|Búsqueda binaria|Cifrado RSA|Ordenamiento rápido
2|¿Cómo se le llama a la instrucción que se le escribe a un modelo generativo?|Prompt|Script|Patch|Commit
3|¿Quiénes recibieron el Nobel de Física 2024 por sentar bases de las redes neuronales?|John Hopfield y Geoffrey Hinton|Yann LeCun y Yoshua Bengio|Demis Hassabis y John Jumper|Alan Turing y Marvin Minsky
2|¿Qué busca la "visión por computadora"?|Que las máquinas interpreten imágenes|Mejorar el brillo de las pantallas|Curar la miopía|Diseñar monitores curvos
3|¿Cómo se llama el argumento de John Searle contra la idea de que una computadora "entiende"?|La habitación china|El gato de Schrödinger|El barco de Teseo|La caverna
1|¿Qué hace un modelo de "texto a imagen"?|Genera una imagen a partir de una descripción|Lee en voz alta|Traduce idiomas|Escanea documentos`,
finanzas: `1|¿Qué es la inflación?|El aumento general y sostenido de los precios|El aumento de los salarios|La baja del dólar|El pago de impuestos
2|¿Qué mide el PIB de un país?|El valor de los bienes y servicios finales que produce|El dinero guardado en bancos|La deuda con otros países|El oro de sus reservas
1|¿Qué es un dividendo?|Parte de las ganancias que una empresa reparte a sus accionistas|Un impuesto a las ventas|Una multa bancaria|Un préstamo a corto plazo
2|¿En qué se diferencia el interés compuesto del simple?|Genera intereses sobre los intereses anteriores|Siempre es más bajo|Solo lo cobran los gobiernos|No cambia con el tiempo
2|¿Cómo se llama un mercado con precios en caída prolongada?|Mercado bajista u "oso"|Mercado alcista o "toro"|Mercado negro|Mercado plano
3|¿Qué flor protagonizó una famosa burbuja especulativa en los Países Bajos del siglo XVII?|El tulipán|La rosa|La orquídea|El girasol
2|¿Qué autor publicó "La riqueza de las naciones" en 1776?|Adam Smith|Karl Marx|John Maynard Keynes|David Ricardo
2|¿Qué es un bono?|Un título de deuda por el que prestas dinero a cambio de intereses|Una parte de la propiedad de una empresa|Un seguro de vida|Una moneda digital
1|¿Qué significa diversificar una inversión?|Repartir el dinero en distintos activos para reducir riesgo|Poner todo en una sola acción|Vender en el primer susto|Pedir prestado para invertir
2|¿Qué criptomoneda fue la primera?|Bitcoin|Ethereum|Litecoin|Dogecoin
3|¿Qué seudónimo usó quien creó Bitcoin?|Satoshi Nakamoto|Vitalik Buterin|Hal Turing|Ross Ulbricht
2|¿Qué es la liquidez de un activo?|La facilidad para convertirlo en efectivo sin perder valor|Su contenido de agua|Su precio histórico|Su nivel de deuda
3|¿Qué banco de inversión quebró en septiembre de 2008 y desató el pánico mundial?|Lehman Brothers|Goldman Sachs|Morgan Stanley|JP Morgan
2|¿Cuál es la moneda de Japón?|El yen|El yuan|El won|El baht
1|¿Qué es un presupuesto?|Un plan de ingresos y gastos|Una deuda vencida|Una cuenta de inversión|Una factura
3|¿Qué describe la curva de Laffer?|La relación entre tasa de impuestos y recaudación|La relación entre edad y ahorro|El precio del petróleo|El crecimiento de la población
2|¿Qué es el costo de oportunidad?|Lo que dejas de ganar por elegir una opción y no otra|El precio de una oferta|La comisión del banco|El costo de abrir un negocio
3|¿Qué índice bursátil sigue a unas 500 grandes empresas de Estados Unidos?|S&P 500|Nikkei|DAX|FTSE 100
2|¿Qué hace un banco central cuando sube la tasa de interés?|Encarece el crédito para frenar la inflación|Imprime billetes nuevos|Baja los impuestos|Regala dinero a los bancos
3|¿Qué es vender "en corto"?|Vender un activo prestado esperando recomprarlo más barato|Vender antes del mediodía|Vender solo unas pocas acciones|Vender sin pagar comisión`,
tecnologia: `1|¿Qué significa WWW?|World Wide Web|World Web Wire|Wide World Window|Web World Work
2|¿Quién inventó la World Wide Web?|Tim Berners-Lee|Bill Gates|Vint Cerf|Steve Jobs
2|¿Qué lenguaje de programación debe su nombre a un grupo de comedia británico?|Python|Ruby|Java|Perl
2|¿Qué sistema operativo inició Linus Torvalds en 1991?|Linux|Windows|Android|Solaris
1|¿Cuántos bits tiene un byte?|8|4|16|10
3|¿A quién se considera autora del primer programa de computadora?|Ada Lovelace|Grace Hopper|Margaret Hamilton|Hedy Lamarr
2|¿Qué predijo Gordon Moore en su famosa ley?|Que los transistores por chip se duplicarían cada par de años|Que internet sería gratis|Que los discos desaparecerían|Que las baterías durarían un mes
2|¿Qué tecnología inalámbrica lleva el nombre de un rey vikingo?|Bluetooth|Wi-Fi|NFC|Zigbee
1|¿Qué hace un firewall?|Filtra el tráfico de red para proteger un sistema|Enfría el procesador|Acelera la descarga|Guarda contraseñas
3|¿Qué actriz de Hollywood coinventó un sistema de salto de frecuencia en los años 40?|Hedy Lamarr|Greta Garbo|Ingrid Bergman|Rita Hayworth
2|¿Qué elemento químico es la base de la mayoría de los chips?|Silicio|Cobre|Oro|Titanio
2|¿Qué es un ataque de phishing?|Un engaño para robar datos haciéndose pasar por alguien confiable|Un virus que borra discos|Una falla eléctrica|Un exceso de visitas
3|¿Cómo se llamó la red precursora de internet, creada en 1969?|ARPANET|ETHERNET|MILNET|USENET
2|¿Qué empresa creó el lenguaje Swift?|Apple|Google|Microsoft|Mozilla
2|¿Qué significa "código abierto"?|Que cualquiera puede ver y modificar el código según su licencia|Que el programa no tiene contraseña|Que solo funciona en línea|Que no tiene errores
1|¿Qué unidad es mayor?|Terabyte|Gigabyte|Megabyte|Kilobyte
3|¿Qué insecto hallado en la computadora Mark II en 1947 hizo famosa la palabra "bug"?|Una polilla|Una cucaracha|Una mosca|Una abeja
3|¿Qué comando de Git trae los cambios del repositorio remoto y los integra?|git pull|git push|git blame|git stash
2|¿Qué propone la computación cuántica como unidad de información?|El cúbit|El pixel|El baudio|El nibble
2|¿Qué puerto universal, con conector reversible, se volvió obligatorio para móviles en la Unión Europea?|USB-C|Micro-USB|Lightning|Mini-HDMI`,
literatura: `1|¿Quién escribió "Cien años de soledad"?|Gabriel García Márquez|Mario Vargas Llosa|Julio Cortázar|Isabel Allende
1|¿Quién escribió "Don Quijote de la Mancha"?|Miguel de Cervantes|Lope de Vega|Francisco de Quevedo|Garcilaso de la Vega
2|¿En qué novela de Juan Rulfo un hijo busca a su padre en Comala?|Pedro Páramo|El llano en llamas|Aura|Los de abajo
2|¿Qué novela distópica de George Orwell presenta al Gran Hermano?|1984|Un mundo feliz|Fahrenheit 451|Nosotros
2|¿En qué se convierte Gregorio Samsa en "La metamorfosis"?|En un insecto monstruoso|En un lobo|En una estatua|En un cuervo
2|¿Quién escribió "Frankenstein"?|Mary Shelley|Jane Austen|Bram Stoker|Emily Brontë
2|¿Qué poeta chileno escribió "Veinte poemas de amor y una canción desesperada"?|Pablo Neruda|Vicente Huidobro|Nicanor Parra|Gabriela Mistral
2|¿Qué novela de Julio Cortázar puede leerse saltando capítulos?|Rayuela|Bestiario|Los premios|62/Modelo para armar
2|¿Quién escribió "Crimen y castigo"?|Fiódor Dostoievski|León Tolstói|Antón Chéjov|Iván Turguénev
3|¿Cuál es el nombre de pila de la autora de "Primero sueño", conocida como sor Juana?|Juana Inés de Asbaje|Juana Manuela Gorriti|Juana de Ibarbourou|Juana de Arco
2|¿Qué griego se considera autor de la "Ilíada" y la "Odisea"?|Homero|Sófocles|Hesíodo|Virgilio
2|¿Cuántos versos tiene un soneto clásico?|14|10|12|16
1|¿Qué planeta visita al final El Principito, donde conoce al aviador?|La Tierra|Marte|Júpiter|Venus
3|¿Qué autora ganó el Nobel de Literatura en 1945, la primera de América Latina?|Gabriela Mistral|Octavio Paz|Clarice Lispector|Rosario Castellanos
2|¿Qué detective vive en el 221B de Baker Street?|Sherlock Holmes|Hércules Poirot|Auguste Dupin|Philip Marlowe
3|¿Qué cuento de Augusto Monterroso empieza "Cuando despertó…"?|El dinosaurio|El eclipse|La oveja negra|Míster Taylor
2|¿Qué obra de Shakespeare transcurre en Elsinor, Dinamarca?|Hamlet|Macbeth|Otelo|El rey Lear
3|¿Quién escribió "El Aleph" y "Ficciones"?|Jorge Luis Borges|Adolfo Bioy Casares|Ernesto Sabato|Roberto Arlt
2|¿Qué ballena obsesiona al capitán Ahab?|Moby Dick|Leviatán|Willy|Orca
3|¿Qué escritora publicó "Una habitación propia" en 1929?|Virginia Woolf|Simone de Beauvoir|Sylvia Plath|Doris Lessing`,
historia: `1|¿En qué año llegó Cristóbal Colón a América?|1492|1521|1453|1510
1|¿Qué muro cayó en 1989?|El de Berlín|El de Adriano|La Gran Muralla|El de los Lamentos
2|¿Qué ciudad fue capital del Imperio mexica?|Tenochtitlan|Teotihuacan|Chichén Itzá|Tula
2|¿Qué civilización construyó Machu Picchu?|Inca|Maya|Azteca|Olmeca
2|¿Con qué documento empezó a limitarse el poder del rey de Inglaterra en 1215?|La Carta Magna|La Bula de Oro|El Tratado de Tordesillas|El Código Napoleónico
2|¿Qué faraona gobernó Egipto y fue pareja de Marco Antonio?|Cleopatra|Nefertiti|Hatshepsut|Isis
2|¿Qué enfermedad arrasó Europa entre 1347 y 1351?|La peste negra|El cólera|La viruela|La gripe española
2|¿Qué país fue el primero en otorgar el voto a las mujeres a nivel nacional, en 1893?|Nueva Zelanda|Reino Unido|Estados Unidos|Finlandia
3|¿Qué emperador romano legalizó el cristianismo con el Edicto de Milán?|Constantino|Nerón|Augusto|Trajano
1|¿Qué país lanzó el Sputnik, primer satélite artificial?|La Unión Soviética|Estados Unidos|China|Francia
2|¿Quién lideró la independencia de la India con resistencia no violenta?|Mahatma Gandhi|Jawaharlal Nehru|Indira Gandhi|Subhas Chandra Bose
2|¿Qué batalla de 1815 marcó la derrota definitiva de Napoleón?|Waterloo|Austerlitz|Trafalgar|Leipzig
3|¿Qué imperio gobernó Solimán el Magnífico?|El otomano|El persa|El mogol|El bizantino
2|¿Qué invento de Gutenberg cambió la difusión del conocimiento en el siglo XV?|La imprenta de tipos móviles|El telescopio|La brújula|El papel
2|¿Quién fue la primera persona en pisar la Luna?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|Michael Collins
3|¿Qué revolución derrocó al zar Nicolás II?|La Revolución rusa de 1917|La Revolución francesa|La Revolución de Octubre de 1905|La Primavera de Praga
2|¿Qué presidente sudafricano pasó 27 años en prisión?|Nelson Mandela|Desmond Tutu|Thabo Mbeki|Jacob Zuma
3|¿Qué tratado repartió en 1494 el mundo por descubrir entre España y Portugal?|Tordesillas|Utrecht|Versalles|Westfalia
2|¿En qué año inició la Revolución mexicana?|1910|1810|1917|1921
3|¿Qué ruta comercial unía China con el Mediterráneo?|La Ruta de la Seda|La Vía Apia|La Ruta del Incienso|El Camino Real`,
geografia: `1|¿Cuál es el país más grande del mundo por superficie?|Rusia|Canadá|China|Estados Unidos
1|¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth
2|¿Qué desierto es el más seco del mundo sin contar los polos?|Atacama|Sahara|Gobi|Kalahari
2|¿Qué país tiene más husos horarios contando sus territorios?|Francia|Rusia|Estados Unidos|China
2|¿Qué río atraviesa más países?|El Danubio|El Nilo|El Amazonas|El Rin
2|¿En qué país está el monte Kilimanjaro?|Tanzania|Kenia|Etiopía|Uganda
1|¿Qué océano es el más grande?|Pacífico|Atlántico|Índico|Ártico
2|¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
3|¿Cuál es el país más pequeño de África continental?|Gambia|Togo|Lesoto|Guinea-Bisáu
2|¿Qué estrecho separa España de Marruecos?|Gibraltar|Bósforo|Magallanes|Ormuz
2|¿Qué ciudad está en dos continentes?|Estambul|El Cairo|Atenas|Moscú
3|¿Qué lago es el más profundo del mundo?|Baikal|Tanganica|Superior|Titicaca
2|¿Cuántos países de América del Sur no tienen salida al mar?|2|1|3|4
3|¿Cuál es la capital de Kazajistán?|Astaná|Almaty|Taskent|Biskek
2|¿Qué país tiene forma de bota?|Italia|Grecia|Croacia|Portugal
2|¿A qué país pertenece Groenlandia como territorio autónomo?|Dinamarca|Noruega|Islandia|Canadá
3|¿Qué país está completamente rodeado por Sudáfrica?|Lesoto|Esuatini|Botsuana|Namibia
2|¿En qué país se encuentra Angkor Wat?|Camboya|Tailandia|Vietnam|Laos
2|¿Cuál es la capital de Turquía?|Ankara|Estambul|Esmirna|Antalya
3|¿Qué fosa oceánica alcanza el punto más profundo del planeta?|La de las Marianas|La de Puerto Rico|La de Tonga|La de Java`,
ciencia: `1|¿Cuál es el símbolo químico del oro?|Au|Ag|Or|Go
1|¿Qué planeta es el más grande del sistema solar?|Júpiter|Saturno|Neptuno|Urano
2|¿Qué partícula tiene carga negativa?|El electrón|El protón|El neutrón|El fotón
2|¿A qué velocidad aproximada viaja la luz en el vacío?|300,000 km por segundo|30,000 km por segundo|3 millones de km por segundo|1,000 km por segundo
2|¿Qué científica ganó el Nobel en dos ciencias distintas?|Marie Curie|Rosalind Franklin|Lise Meitner|Ada Yonath
2|¿Qué gas es el más abundante en la atmósfera terrestre?|Nitrógeno|Oxígeno|Dióxido de carbono|Argón
2|¿Qué orgánulo produce la mayor parte de la energía de la célula?|La mitocondria|El ribosoma|El núcleo|El lisosoma
2|¿Quién propuso la teoría de la relatividad general?|Albert Einstein|Isaac Newton|Niels Bohr|Max Planck
3|¿Qué mide la escala de Mohs?|La dureza de los minerales|La fuerza de un sismo|La acidez|La temperatura
1|¿A cuántos grados Celsius hierve el agua al nivel del mar?|100|90|120|212
2|¿Qué estudia la entomología?|Los insectos|El origen de las palabras|Los hongos|Las rocas
3|¿Qué científico ordenó la tabla periódica en 1869?|Dmitri Mendeléyev|Antoine Lavoisier|John Dalton|Robert Boyle
2|¿Qué fuerza mantiene a los planetas en órbita?|La gravedad|El magnetismo|La fricción|La fuerza nuclear fuerte
3|¿Qué número es la constante de Euler, aproximadamente?|2.718|3.141|1.618|1.414
2|¿Qué ángulo suman los interiores de un triángulo plano?|180°|360°|90°|270°
2|¿Qué célula transporta el oxígeno en la sangre?|El glóbulo rojo|El glóbulo blanco|La plaqueta|La neurona
3|¿Cómo se llama el paso directo de sólido a gas?|Sublimación|Condensación|Fusión|Evaporación
2|¿Qué tipo de animal era el primer ser vivo enviado a orbitar la Tierra, Laika?|Una perra|Una chimpancé|Una gata|Una ratona
3|¿Qué galaxia chocará con la Vía Láctea dentro de miles de millones de años, según varios modelos?|Andrómeda|El Sombrero|Triángulo|La Rueda de Carro
2|¿Cuál es el único número primo par?|2|0|4|1`,
naturaleza: `1|¿Cuál es el animal más grande que ha existido, según se sabe?|La ballena azul|El argentinosaurio|El elefante africano|El megalodón
1|¿Qué animal terrestre es el más rápido?|El guepardo|El león|El antílope|El galgo
2|¿Cuántos corazones tiene un pulpo?|3|1|2|8
2|¿Qué mamífero pone huevos?|El ornitorrinco|El murciélago|El koala|El manatí
2|¿Qué insecto poliniza y produce miel?|La abeja|La avispa|La mariposa|El abejorro
2|¿Cómo se llama el proceso con que las plantas convierten luz en alimento?|Fotosíntesis|Respiración|Ósmosis|Germinación
3|¿Qué animal puede sobrevivir al vacío del espacio?|El tardígrado|La cucaracha|El escorpión|La medusa
2|¿Qué ajolote endémico de México puede regenerar sus extremidades?|El de Xochimilco|El de Yucatán|El de Sonora|El de Tijuana
2|¿Qué ave no vuela y vive en la Antártida?|El pingüino|El kiwi|El avestruz|El emú
3|¿Qué árbol tiene los ejemplares vivos más altos del mundo?|La secuoya roja|El baobab|El eucalipto|El ahuehuete
1|¿Qué comen los koalas casi exclusivamente?|Hojas de eucalipto|Bambú|Insectos|Frutas
2|¿Cómo se llama un grupo de lobos?|Manada|Enjambre|Cardumen|Piara
3|¿Qué porcentaje aproximado del ADN compartimos con el chimpancé?|98%|75%|50%|85%
2|¿Qué tiburón es el pez más grande del mundo?|El tiburón ballena|El tiburón blanco|El tiburón martillo|El tiburón tigre
2|¿Qué animal duerme de pie y tiene el cuello más largo?|La jirafa|El caballo|El flamenco|El camello
3|¿Cómo se llama la relación en la que dos especies se benefician?|Mutualismo|Parasitismo|Depredación|Competencia
2|¿Qué parte del cactus son las espinas, en realidad?|Hojas modificadas|Raíces|Flores secas|Ramas
2|¿Qué mariposa migra de Canadá a los bosques de México?|La monarca|La morfo azul|La blanca de la col|La cola de golondrina
3|¿Qué serpiente es la más larga del mundo?|La pitón reticulada|La anaconda verde|La cobra real|La mamba negra
2|¿De qué está hecho el cuerno del rinoceronte?|Queratina|Hueso|Marfil|Cartílago`,
arte: `1|¿Quién pintó la Mona Lisa?|Leonardo da Vinci|Miguel Ángel|Rafael|Sandro Botticelli
1|¿Quién pintó "La noche estrellada"?|Vincent van Gogh|Claude Monet|Paul Gauguin|Paul Cézanne
2|¿Qué muralista mexicano fue esposo de Frida Kahlo?|Diego Rivera|José Clemente Orozco|David Alfaro Siqueiros|Rufino Tamayo
2|¿Qué obra pintó Picasso tras el bombardeo de un pueblo vasco?|Guernica|Las señoritas de Avignon|El viejo guitarrista|La paloma
2|¿Qué arquitecto diseñó la Sagrada Familia?|Antoni Gaudí|Santiago Calatrava|Le Corbusier|Oscar Niemeyer
2|¿A qué movimiento perteneció Salvador Dalí?|Surrealismo|Cubismo|Impresionismo|Barroco
3|¿Quién esculpió "El pensador"?|Auguste Rodin|Donatello|Constantin Brancusi|Gian Lorenzo Bernini
2|¿En qué museo está la Venus de Milo?|El Louvre|El Prado|El Museo Británico|Los Uffizi
2|¿Quién pintó "Las meninas"?|Diego Velázquez|Francisco de Goya|El Greco|Bartolomé Murillo
2|¿Qué técnica pinta sobre yeso húmedo?|Fresco|Óleo|Acuarela|Grabado
3|¿Qué artista japonés creó "La gran ola de Kanagawa"?|Hokusai|Hiroshige|Yayoi Kusama|Utamaro
3|¿Qué arquitecta diseñó el Centro Heydar Aliyev en Bakú?|Zaha Hadid|Kazuyo Sejima|Lina Bo Bardi|Jeanne Gang
2|¿Qué estilo asociamos con latas de sopa y Andy Warhol?|Pop art|Minimalismo|Dadaísmo|Art déco
2|¿Qué pintor es famoso por sus nenúfares?|Claude Monet|Édouard Manet|Edgar Degas|Camille Pissarro
3|¿Quién pintó "La joven de la perla"?|Johannes Vermeer|Rembrandt|Frans Hals|Jan van Eyck
2|¿Qué tres colores son los primarios de la luz?|Rojo, verde y azul|Rojo, amarillo y azul|Cian, magenta y amarillo|Blanco, negro y gris
3|¿Qué arquitecto mexicano ganó el premio Pritzker en 1980?|Luis Barragán|Ricardo Legorreta|Mario Pani|Teodoro González de León
2|¿Qué estatua mide más de 5 metros y Miguel Ángel talló de un solo bloque?|El David|La Piedad|El Moisés|El Discóbolo
3|¿Qué corriente fundó Kandinski, entre otros, sin representar objetos reconocibles?|Arte abstracto|Realismo|Rococó|Prerrafaelismo
2|¿Qué catedral de París se incendió en abril de 2019?|Notre Dame|Sacré Cœur|Saint-Denis|La Sainte-Chapelle`,
mitologia: `1|¿Quién es el rey de los dioses griegos?|Zeus|Poseidón|Hades|Apolo
1|¿Qué dios nórdico empuña el martillo Mjölnir?|Thor|Odín|Loki|Balder
2|¿Qué criatura vivía en el laberinto de Creta?|El Minotauro|La Hidra|El Cíclope|La Quimera
2|¿Quién convertía en piedra a quien la mirara?|Medusa|Circe|Medea|Casandra
2|¿Qué dios mexica es la "serpiente emplumada"?|Quetzalcóatl|Tláloc|Huitzilopochtli|Tezcatlipoca
2|¿Qué dios egipcio tiene cabeza de chacal?|Anubis|Horus|Ra|Thot
2|¿Quién robó el fuego a los dioses para dárselo a la humanidad?|Prometeo|Sísifo|Ícaro|Atlas
3|¿Cómo se llama el fin del mundo en la mitología nórdica?|Ragnarök|Valhalla|Yggdrasil|Bifröst
2|¿Qué héroe griego solo era vulnerable en el talón?|Aquiles|Héctor|Perseo|Teseo
2|¿Quién se enamoró de su propio reflejo?|Narciso|Orfeo|Adonis|Jacinto
3|¿Cómo se llama el libro sagrado de los mayas quichés?|Popol Vuh|Chilam Balam|Rabinal Achí|Códice Dresde
3|¿Qué dios hindú tiene cabeza de elefante?|Ganesha|Shiva|Vishnu|Hanuman
2|¿Quién es el equivalente romano de Afrodita?|Venus|Juno|Minerva|Diana
3|¿Qué castigo recibió Sísifo?|Empujar una roca cuesta arriba para siempre|Sostener el cielo|Tener hambre eterna|Ser devorado por un águila
2|¿Qué dios mexica reina sobre la lluvia?|Tláloc|Xipe Tótec|Mictlantecuhtli|Tonatiuh
2|¿Qué guardián de tres cabezas cuida el inframundo griego?|Cerbero|Fenrir|Caronte|Tifón
3|¿Cómo se llama el inframundo mexica?|Mictlán|Xibalbá|Aztlán|Tamoanchan
3|¿Qué rey de Uruk protagoniza una de las epopeyas más antiguas?|Gilgamesh|Hammurabi|Sargón|Nabucodonosor
2|¿Quién voló demasiado cerca del Sol?|Ícaro|Faetón|Belerofonte|Dédalo
3|¿Qué diosa japonesa representa al Sol?|Amaterasu|Izanami|Inari|Tsukuyomi`,
sociedad: `2|¿Qué filósofo dijo "Pienso, luego existo"?|René Descartes|Immanuel Kant|Platón|David Hume
2|¿Qué filósofo griego murió bebiendo cicuta?|Sócrates|Aristóteles|Diógenes|Epicuro
2|¿Cuántos países tiene como miembros la ONU?|193|150|206|180
2|¿Qué documento de 1948 proclama los derechos de todas las personas?|La Declaración Universal de los Derechos Humanos|La Carta de Atenas|El Pacto de Varsovia|La Convención de Ginebra
2|¿Qué idioma tiene más hablantes nativos en el mundo?|Chino mandarín|Inglés|Español|Hindi
2|¿Quién propuso la jerarquía de necesidades en forma de pirámide?|Abraham Maslow|Sigmund Freud|Carl Jung|Jean Piaget
3|¿Qué experimento de 1961 estudió la obediencia a la autoridad con supuestas descargas?|El de Milgram|El de Pávlov|El de Asch|El del malvavisco
2|¿Quién es considerado el padre del psicoanálisis?|Sigmund Freud|Carl Rogers|B. F. Skinner|Wilhelm Wundt
3|¿Qué filósofa estudió la "banalidad del mal"?|Hannah Arendt|Simone Weil|Judith Butler|Martha Nussbaum
2|¿En qué ciudad está la sede principal de la ONU?|Nueva York|Ginebra|Viena|París
3|¿Qué lengua artificial creó L. L. Zamenhof en 1887?|Esperanto|Interlingua|Klingon|Volapük
2|¿Qué poder hace las leyes en una democracia con división de poderes?|El legislativo|El ejecutivo|El judicial|El electoral
2|¿Qué religión tiene como libro sagrado el Corán?|El islam|El judaísmo|El hinduismo|El budismo
3|¿Quién escribió "El segundo sexo"?|Simone de Beauvoir|Betty Friedan|Mary Wollstonecraft|Virginia Woolf
2|¿Qué filósofo escribió "Así habló Zaratustra"?|Friedrich Nietzsche|Arthur Schopenhauer|Karl Marx|Georg Hegel
2|¿Cuál es la lengua indígena más hablada de México?|Náhuatl|Maya|Zapoteco|Mixteco
3|¿Qué sesgo nos lleva a buscar información que apoye lo que ya creemos?|De confirmación|De anclaje|Del superviviente|De retrospectiva
3|¿Qué pensador escribió "El contrato social"?|Jean-Jacques Rousseau|Voltaire|John Locke|Montesquieu
1|¿Cuántos días tiene un año bisiesto?|366|365|364|367
3|¿Qué efecto hace que quien menos sabe sobreestime lo que sabe?|Dunning-Kruger|Placebo|Halo|Mariposa`,
gastronomia: `1|¿De qué está hecha la tortilla mexicana tradicional?|Maíz nixtamalizado|Arroz|Avena|Papa
1|¿De qué país es originario el sushi?|Japón|China|Corea|Tailandia
2|¿Cuál es el ingrediente principal del hummus?|Garbanzo|Lenteja|Haba|Berenjena
2|¿Qué especia, obtenida de una flor, es la más cara del mundo por peso?|Azafrán|Vainilla|Cardamomo|Canela
2|¿De qué planta se obtiene el tequila?|Agave azul|Maguey espadín|Caña de azúcar|Nopal
2|¿Qué fruto seco lleva el mazapán clásico europeo?|Almendra|Nuez|Avellana|Pistache
2|¿Qué país consume más café por persona, entre estos?|Finlandia|Italia|Colombia|Brasil
2|¿Qué levadura o fermento natural se usa en el pan de masa madre?|Levaduras silvestres y bacterias lácticas|Bicarbonato|Polvo para hornear|Vinagre
3|¿Qué unidad mide el picor de los chiles?|Scoville|Brix|Richter|Baumé
2|¿Qué queso italiano se usa en la pizza margarita?|Mozzarella|Gorgonzola|Pecorino|Provolone
3|¿Qué quinto sabor describió el japonés Kikunae Ikeda?|Umami|Astringente|Metálico|Graso
2|¿De dónde es originario el ceviche más famoso, plato nacional?|Perú|Argentina|Cuba|Portugal
1|¿Cuál es la base del guacamole?|Aguacate|Tomate verde|Pepino|Calabaza
2|¿Qué bebida se obtiene de fermentar uvas?|Vino|Cerveza|Sidra|Sake
3|¿Qué significa "al dente"?|Firme al morder|Muy caliente|Con mucho queso|Cocido al vapor
2|¿De qué país son típicos los pierogi?|Polonia|Suecia|Hungría|Grecia
2|¿Qué ingrediente da color verde al pesto?|Albahaca|Perejil|Espinaca|Cilantro
3|¿Qué reacción química dora la carne y el pan?|La reacción de Maillard|La saponificación|La ósmosis|La fermentación
2|¿Qué grano es la base del risotto?|Arroz|Cebada|Trigo|Quinoa
3|¿De qué civilización viene la palabra "chocolate", según el origen más aceptado?|Mexica (náhuatl)|Griega|Árabe|Inca`,
deportes: `1|¿Cuántos jugadores por equipo hay en la cancha en un partido de fútbol?|11|10|9|12
1|¿Cada cuántos años se celebran los Juegos Olímpicos de verano?|4|2|5|3
2|¿Qué país ha ganado más Copas del Mundo de fútbol masculino?|Brasil|Alemania|Italia|Argentina
2|¿Cuántos puntos vale un triple en baloncesto?|3|2|1|4
2|¿En qué deporte se usa el término "love" para cero?|Tenis|Golf|Críquet|Bádminton
2|¿Qué distancia tiene un maratón?|42.195 km|40 km|45.5 km|38.7 km
2|¿Qué velocista jamaicano tiene el récord mundial de 100 metros?|Usain Bolt|Yohan Blake|Asafa Powell|Carl Lewis
2|¿Qué torneo de tenis se juega sobre césped?|Wimbledon|Roland Garros|Abierto de Australia|Abierto de Estados Unidos
3|¿Qué ciudad fue sede de los primeros Juegos Olímpicos modernos en 1896?|Atenas|París|Londres|Olimpia
2|¿Qué gimnasta rumana logró el primer 10 perfecto olímpico?|Nadia Comaneci|Simone Biles|Olga Korbut|Larisa Latynina
2|¿En qué deporte se compite por el maillot amarillo?|Ciclismo|Atletismo|Remo|Esquí
2|¿Cuántos hoyos tiene un campo de golf reglamentario?|18|9|16|21
3|¿Qué arte marcial brasileña combina danza y lucha?|Capoeira|Jiu-jitsu|Vale tudo|Luta livre
2|¿De qué color es el cinturón más alto en karate para la mayoría de practicantes?|Negro|Rojo y blanco|Café|Azul
2|¿Cuántos sets debe ganar un hombre en la final de Wimbledon?|3|2|4|5
3|¿Qué pieza de ajedrez es la única que puede saltar sobre otras?|El caballo|La torre|El alfil|La dama
2|¿Qué país inventó el judo?|Japón|Corea|China|Brasil
3|¿Qué piloto ganó siete campeonatos de Fórmula 1 antes que Lewis Hamilton?|Michael Schumacher|Ayrton Senna|Alain Prost|Juan Manuel Fangio
1|¿Con qué se golpea la pelota en el béisbol?|Un bate|Una raqueta|Un palo de hockey|Un taco
3|¿Cuántos aros tiene el símbolo olímpico?|5|4|6|7`,
cultura_pop: `1|¿Qué instrumento tiene normalmente 88 teclas?|El piano|El acordeón|El órgano de tubos|El clavecín
2|¿Qué grupo británico grabó "Bohemian Rhapsody"?|Queen|The Beatles|Pink Floyd|The Rolling Stones
2|¿Quién dirigió "El laberinto del fauno"?|Guillermo del Toro|Alfonso Cuarón|Alejandro G. Iñárritu|Pedro Almodóvar
2|¿Qué compositor siguió creando casi completamente sordo?|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Frédéric Chopin
1|¿Qué estudio creó "Toy Story"?|Pixar|DreamWorks|Studio Ghibli|Illumination
2|¿Qué videojuego de bloques creó Alekséi Pázhitnov en 1984?|Tetris|Minecraft|Arkanoid|Columns
2|¿Cuántas cuerdas tiene un violín?|4|6|5|8
2|¿Qué película de animación japonesa ganó el Óscar en 2003?|El viaje de Chihiro|Akira|Mi vecino Totoro|Your Name
2|¿Qué videojuego es el más vendido de la historia?|Minecraft|Tetris para Game Boy|Wii Sports|GTA V
3|¿Qué compositor escribió "Las cuatro estaciones"?|Antonio Vivaldi|Giuseppe Verdi|Gioachino Rossini|Niccolò Paganini
2|¿De qué país es el género musical K-pop?|Corea del Sur|Japón|China|Tailandia
2|¿Qué fontanero es la mascota de Nintendo?|Mario|Luigi|Sonic|Link
3|¿Qué película ganó el Óscar a mejor película siendo la primera de habla no inglesa?|Parásitos|Roma|Amélie|El tigre y el dragón
2|¿Qué serie transcurre en el pueblo ficticio de Hawkins?|Stranger Things|Dark|Twin Peaks|Riverdale
2|¿Qué cantante es conocido como "el Divo de Juárez"?|Juan Gabriel|José José|Vicente Fernández|Luis Miguel
3|¿Qué hermanos hicieron en 1895 una de las primeras proyecciones de cine?|Los Lumière|Los Wright|Los Grimm|Los Warner
2|¿Qué estilo de baile nació en los arrabales del Río de la Plata?|Tango|Salsa|Cumbia|Flamenco
2|¿Quién es el creador de "La guerra de las galaxias"?|George Lucas|Steven Spielberg|James Cameron|Ridley Scott
3|¿Qué ópera de Bizet transcurre en Sevilla?|Carmen|Aida|Tosca|La traviata
1|¿Cuántas líneas tiene un pentagrama?|5|4|6|7`,
}
export interface Pregunta { id: string, cat: CatId, dif: number, q: string, ok: string, no: string[] }
export const PREGUNTAS: Pregunta[] = (Object.keys(T) as CatId[]).flatMap(cat => T[cat].split('\n').map((l, i) => { const [d, q, ok, ...no] = l.split('|'); return { id: cat + i, cat, dif: +d, q, ok, no } }))

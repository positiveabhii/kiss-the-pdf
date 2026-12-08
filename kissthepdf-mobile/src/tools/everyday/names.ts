/**
 * Name lists for the Random Name Generator, written for this app (the
 * website uses @faker-js/faker's locale data; none of it is copied here).
 * They are common given names and family names from each region, chosen to
 * cover its different communities and languages. Each list is a
 * space-separated string to keep the file small; East Asian, Cyrillic and
 * Arabic lists are in their own scripts, like the website's.
 */

export type RegionNames = { label: string; female: string[]; male: string[]; last: string[]; lastFemale?: string[]; familyFirst?: boolean };

/** Space-separated list; "_" stands for a space inside one name (Juan_Carlos, van_der_Meer). */
const w = (s: string) => s.trim().split(/\s+/).map((x) => x.replace(/_/g, " "));

export const REGIONS: Record<string, RegionNames> = {
  en_US: {
    label: "United States",
    female: w("Olivia Emma Ava Sophia Mia Harper Amelia Evelyn Abigail Emily Madison Chloe Grace Zoe Aaliyah Maya Camila Gabriela Jasmine Kayla Brianna Naomi Hannah Leah Priya Mei Valentina Ruby Sadie Nora"),
    male: w("Liam Noah Oliver Elijah James William Benjamin Lucas Henry Mason Ethan Logan Jackson Caleb Isaiah Jayden Marcus Andre Darius Mateo Diego Carlos Nathan Ryan Tyler Austin Kevin Jamal Wyatt Owen"),
    last: w("Smith Johnson Williams Brown Jones Garcia Miller Davis Rodriguez Martinez Hernandez Lopez Wilson Anderson Thomas Taylor Moore Jackson Martin Lee Thompson White Harris Clark Lewis Robinson Walker Young Allen King Wright Scott Nguyen Patel Kim Washington Brooks Rivera Cooper Reed"),
  },
  en_GB: {
    label: "United Kingdom",
    female: w("Olivia Amelia Isla Ava Ivy Freya Lily Florence Mia Willow Rosie Sophia Isabella Grace Evie Poppy Ella Daisy Harriet Imogen Eleanor Ruby Phoebe Martha Aisha Zara Niamh Seren Eilidh Maryam"),
    male: w("Oliver George Noah Arthur Harry Leo Muhammad Jack Charlie Oscar Jacob Henry Thomas Freddie Alfie Theo William Archie Joshua Alexander James Edward Rhys Callum Finlay Owen Rory Hamish Kian Dylan"),
    last: w("Smith Jones Williams Taylor Brown Davies Evans Wilson Thomas Johnson Roberts Robinson Thompson Wright Walker White Edwards Hughes Green Hall Wood Harris Lewis Martin Jackson Clarke Clark Turner Hill Scott Cooper Morris Ward Moore King Watson Baker Patel Khan Campbell MacDonald Murray"),
  },
  en_IN: {
    label: "India",
    female: w(
      "Aarya Ananya Diya Saanvi Aadhya Ishita Kavya Meera Priya Riya Sneha Pooja Neha Anjali Shreya Tanvi Nandini Lakshmi Divya Deepika Revathi Kaveri Bhavana Harini Keerthana Anusha Swathi Malavika Aparna Gayatri Sruthi Pallavi Rupali Mrunal Shalini Payal Simran Harpreet Gurleen Jasleen Ayesha Zoya Fatima Sana Mehreen Nazia Rukhsar Mary Ruth Sharon Tenzin Pema Lalremruati Bidisha Moumita Sohini Ankita Ipsita Sujata"
    ),
    male: w(
      "Aarav Vivaan Aditya Arjun Sai Reyansh Krishna Ishaan Rohan Rahul Amit Vikram Karan Nikhil Siddharth Varun Aniket Pranav Harsh Yash Venkatesh Srinivas Karthik Suresh Ramesh Prakash Ravi Manoj Arvind Ganesh Vignesh Murali Praveen Anand Sanjay Debashish Sourav Arnab Subhash Abhijit Gurpreet Harjeet Manpreet Jaspreet Imran Faisal Arif Zaid Irfan Salman Joseph Thomas Abraham Tenzin Lalit Biswajit Chiranjeev"
    ),
    last: w(
      "Sharma Verma Gupta Agarwal Jain Mehta Shah Patel Desai Joshi Kulkarni Deshpande Patil Pawar Shinde Gaikwad Iyer Iyengar Krishnan Subramanian Raman Natarajan Pillai Nair Menon Kurup Reddy Rao Naidu Chowdary Varma Gowda Shetty Hegde Kamath Bhat Banerjee Chatterjee Mukherjee Bose Ghosh Das Sen Dutta Roy Mishra Pandey Tiwari Dubey Tripathi Yadav Singh Chauhan Rathore Thakur Sinha Prasad Kumar Mohanty Panda Sahoo Barua Gogoi Khan Qureshi Siddiqui Ansari Sheikh Syed Fernandes D'Souza Pereira Gomes D'Silva Kaur Gill Sandhu Dhillon Grewal Bhatia Malhotra Kapoor Khanna Arora Chopra Sethi Bedi Bhutia Sangma Lyngdoh Hmar Wangchuk"
    ),
  },
  en_AU: {
    label: "Australia",
    female: w("Charlotte Olivia Amelia Isla Mia Ava Grace Willow Harper Chloe Matilda Ruby Sienna Zoe Evie Isabella Sophie Ella Lucy Georgia Mackenzie Jade Tahlia Indi Mei Leilani Aaliyah Priya Kirra Jarrah"),
    male: w("Oliver Noah Jack William Leo Henry Lucas Thomas Charlie Hudson Archie Harrison Lachlan Cooper Mason Hunter Liam Flynn Riley Kai Angus Xavier Jayden Ethan Lincoln Bailey Darcy Tyson Arjun Minh"),
    last: w("Smith Jones Williams Brown Wilson Taylor Johnson White Martin Anderson Thompson Nguyen Thomas Walker Harris Lee Ryan Robinson Kelly King Davis Wright Evans Roberts Green Hall Wood Jackson Clarke Patel Singh Murphy Mitchell OBrien Campbell Stewart Tran Chen Russo"),
  },
  en_NG: {
    label: "Nigeria",
    female: w("Chiamaka Adaeze Ngozi Nneka Ifeoma Chioma Amarachi Obiageli Funmilayo Folake Adebola Titilayo Yetunde Bisola Temitope Damilola Aisha Fatima Hauwa Zainab Halima Maryam Blessing Precious Esther Grace Efe Ese Ebiere Nkechi"),
    male: w("Chinedu Emeka Obinna Chukwuemeka Ikenna Nnamdi Uchenna Kelechi Tunde Babatunde Olumide Segun Femi Kayode Adewale Gbenga Musa Ibrahim Abubakar Usman Sani Yusuf Aliyu Daniel Samuel Emmanuel David Ovie Tamuno Efosa"),
    last: w("Okafor Okonkwo Eze Nwosu Obi Okeke Nnadi Onyeka Uche Chukwu Adeyemi Adebayo Ogunleye Oladipo Olawale Balogun Afolabi Bello Abubakar Mohammed Ibrahim Danjuma Garba Lawal Suleiman Musa Ekpo Bassey Etim Okon Edet Ojo Ogbu Agbaje Akpan Omoregie Osagie Igbinedion Tamuno Briggs"),
  },
  de: {
    label: "Germany",
    female: w("Emma Mia Hannah Sofia Emilia Lina Mila Ella Clara Lea Marie Leni Anna Lena Johanna Charlotte Luise Greta Frieda Paula Laura Julia Sarah Katharina Sabine Petra Ursula Ayse Elif Zeynep"),
    male: w("Noah Matteo Leon Paul Elias Finn Felix Ben Henry Emil Luca Jonas Lukas Maximilian Moritz Theo Jakob Anton Niklas Tim Jan Tobias Stefan Thomas Michael Andreas Klaus Jürgen Mehmet Emre"),
    last: w("Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Schäfer Koch Bauer Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hofmann Hartmann Lange Schmitt Werner Krause Meier Lehmann Schmid Schulze Maier Köhler Herrmann König Walter Yılmaz Kaya Nowak"),
  },
  fr: {
    label: "France",
    female: w("Louise Ambre Alice Rose Jade Emma Anna Lina Chloé Léa Inès Mila Julia Léna Manon Camille Sarah Zoé Juliette Lucie Margaux Clémence Pauline Élodie Nathalie Isabelle Sylvie Yasmine Amira Fatoumata"),
    male: w("Gabriel Raphaël Léo Louis Arthur Jules Maël Adam Lucas Hugo Nathan Paul Ethan Noah Tom Théo Antoine Mathis Baptiste Clément Julien Nicolas Pierre Philippe Olivier Thierry Mohamed Karim Youssef Moussa"),
    last: w("Martin Bernard Thomas Petit Robert Richard Durand Dubois Moreau Laurent Simon Michel Lefebvre Leroy Roux David Bertrand Morel Fournier Girard Bonnet Dupont Lambert Fontaine Rousseau Vincent Muller Lefèvre Faure André Mercier Blanc Guérin Boyer Garnier Chevalier François Legrand Benali Diallo"),
  },
  es: {
    label: "Spain",
    female: w("Lucía Sofía Martina María Julia Paula Valeria Emma Daniela Carla Alba Noa Olivia Sara Carmen Laura Marta Elena Ana Cristina Isabel Pilar Rocío Nerea Ainhoa Itziar Montserrat Núria Aitana Lola"),
    male: w("Hugo Martín Lucas Mateo Leo Daniel Alejandro Pablo Manuel Álvaro Adrián David Mario Diego Javier Sergio Carlos Antonio José Francisco Jorge Raúl Iker Unai Aitor Jordi Pau Xavier Marc Rubén"),
    last: w("García Rodríguez González Fernández López Martínez Sánchez Pérez Gómez Martín Jiménez Hernández Ruiz Díaz Moreno Muñoz Álvarez Romero Gutiérrez Alonso Navarro Torres Domínguez Ramos Gil Vázquez Serrano Blanco Molina Morales Suárez Ortega Delgado Castro Ortiz Rubio Marín Sanz Iglesias Garrido"),
  },
  es_MX: {
    label: "Mexico",
    female: w("Sofía Valentina Regina Camila María Fernanda Ximena Renata Valeria Daniela Mariana Victoria Natalia Andrea Guadalupe Alejandra Gabriela Paola Itzel Citlali Yaretzi Abril Lupita Rosa Leticia Patricia Verónica Claudia Brenda Karla"),
    male: w("Santiago Mateo Sebastián Leonardo Emiliano Diego Miguel_Ángel Daniel Alejandro Iker Gael Jesús José_Luis Juan_Carlos Francisco Jorge Ricardo Eduardo Fernando Arturo Roberto Raúl Héctor Javier Rodrigo Cuauhtémoc Tonatiuh"),
    last: w("Hernández García Martínez López González Pérez Rodríguez Sánchez Ramírez Cruz Flores Gómez Morales Vázquez Reyes Jiménez Torres Díaz Gutiérrez Ruiz Mendoza Aguilar Ortiz Moreno Castillo Romero Álvarez Méndez Chávez Rivera Juárez Ramos Domínguez Herrera Medina Castro Vargas Guzmán Velázquez Rojas"),
  },
  pt_BR: {
    label: "Brazil",
    female: w("Helena Alice Laura Maria Valentina Heloísa Cecília Sophia Manuela Júlia Isabella Lívia Beatriz Ana_Luiza Gabriela Mariana Larissa Fernanda Camila Juliana Patrícia Aline Vitória Yasmin Raissa Thaís Bianca Iara Jussara"),
    male: w("Miguel Arthur Gael Heitor Theo Davi Gabriel Bernardo Samuel Pedro Lucas Matheus Rafael Guilherme Gustavo Felipe Thiago Bruno Rodrigo Leonardo João_Paulo Carlos_Eduardo Marcelo Fábio Vinícius Caio Igor Diego"),
    last: w("Silva Santos Oliveira Souza Rodrigues Ferreira Alves Pereira Lima Gomes Costa Ribeiro Martins Carvalho Almeida Lopes Soares Fernandes Vieira Barbosa Rocha Dias Nascimento Andrade Moreira Nunes Marques Machado Mendes Freitas Cardoso Ramos Gonçalves Santana Teixeira Araújo Moraes Tanaka Yamamoto Haddad"),
  },
  it: {
    label: "Italy",
    female: w("Sofia Aurora Giulia Ginevra Vittoria Beatrice Alice Ludovica Emma Matilde Anna Camilla Chiara Giorgia Francesca Martina Sara Elena Valentina Federica Alessandra Paola Silvia Roberta Rosa Lucia Maria Carla Bianca Noemi"),
    male: w("Leonardo Francesco Alessandro Lorenzo Mattia Andrea Gabriele Tommaso Riccardo Edoardo Matteo Giuseppe Antonio Marco Luca Davide Simone Federico Stefano Paolo Giovanni Roberto Salvatore Vincenzo Pietro Domenico Fabio Massimo Emanuele Nicola"),
    last: w("Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti De_Luca Mancini Costa Giordano Rizzo Lombardi Moretti Barbieri Fontana Santoro Mariani Rinaldi Caruso Ferrara Galli Martini Leone Longo Gentile Martinelli Vitale Lombardo Serra Coppola De Santis D'Angelo Marchetti"),
  },
  nl: {
    label: "Netherlands",
    female: w("Emma Julia Mila Tess Sophie Zoë Sara Nora Yara Eva Liv Saar Anna Fleur Lotte Noor Sanne Femke Anouk Iris Marieke Ingrid Annelies Petra Esther Maartje Fatima Naima Chanel Dewi"),
    male: w("Noah Luca Liam Sem Lucas Daan Finn Levi Milan Bram Jesse Thijs Ruben Lars Sven Wouter Tim Thomas Jeroen Bas Pieter Willem Joost Maarten Sander Mohamed Youssef Mehmet Rajesh Kevin"),
    last: w("de_Jong Jansen de_Vries van_den_Berg van_Dijk Bakker Janssen Visser Smit Meijer de_Boer Mulder de_Groot Bos Vos Peters Hendriks van_Leeuwen Dekker Brouwer de_Wit Dijkstra Smits de_Graaf van_der_Meer van_der_Linden Kok Jacobs de_Haan Vermeulen van_den_Heuvel Veenstra Kuipers Schouten Willems"),
  },
  pl: {
    label: "Poland",
    female: w("Zofia Hanna Julia Maja Laura Zuzanna Oliwia Alicja Pola Lena Maria Amelia Wiktoria Natalia Aleksandra Katarzyna Agnieszka Małgorzata Joanna Ewa Magdalena Monika Anna Barbara Dorota Karolina Marta Paulina Justyna Beata"),
    male: w("Antoni Jan Aleksander Franciszek Nikodem Szymon Filip Jakub Leon Stanisław Mikołaj Wojciech Kacper Piotr Paweł Krzysztof Tomasz Andrzej Marcin Michał Łukasz Grzegorz Adam Mateusz Dawid Rafał Bartosz Kamil Marek Józef"),
    last: w("Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur Kwiatkowski Krawczyk Piotrowski Grabowski Nowakowski Pawłowski Michalski Nowicki Adamczyk Dudek Zając Wieczorek Jabłoński Król Majewski Olszewski"),
    lastFemale: w("Nowak Kowalska Wiśniewska Wójcik Kowalczyk Kamińska Lewandowska Zielińska Szymańska Woźniak Dąbrowska Kozłowska Jankowska Mazur Kwiatkowska Krawczyk Piotrowska Grabowska Nowakowska Pawłowska Michalska Nowicka Adamczyk Dudek Zając Wieczorek Jabłońska Król Majewska Olszewska"),
  },
  sv: {
    label: "Sweden",
    female: w("Alice Maja Elsa Astrid Vera Wilma Ebba Alma Selma Olivia Saga Ella Freja Agnes Lilly Signe Ingrid Karin Kristina Eva Anna Linnéa Johanna Sara Emma Malin Elin Amira Hiba Aylin"),
    male: w("Noah William Hugo Lucas Liam Oliver Elias Adam Matteo Alexander Nils Theo Ludvig Viktor Axel Oscar Erik Lars Karl Anders Johan Per Mikael Fredrik Gustav Magnus Björn Ali Omar Mohammed"),
    last: w("Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Pettersson Jonsson Jansson Hansson Bengtsson Jönsson Lindberg Jakobsson Magnusson Lindström Olofsson Lindqvist Lindgren Berg Axelsson Bergström Lundberg Lind Lundgren Lundqvist Mattsson Berglund Fredriksson Sandberg Henriksson Ali Mohammed Hussein Ahmed"),
  },
  tr: {
    label: "Türkiye",
    female: w("Zeynep Elif Defne Asel Eylül Azra Nehir Ecrin Duru Ada Meryem Hiranur Ayşe Fatma Emine Hatice Zehra Esra Büşra Merve Gamze Özlem Sevgi Derya Selin Burcu Ceren Pınar Gizem Nazlı"),
    male: w("Alparslan Yusuf Göktuğ Miraç Eymen Ömer Aras Mustafa Ahmet Mehmet Ali Hüseyin Hasan İbrahim Murat Emre Burak Can Kerem Kaan Efe Arda Deniz Barış Serkan Oğuz Volkan Tolga Cem Onur"),
    last: w("Yılmaz Kaya Demir Şahin Çelik Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Korkmaz Özcan Erdoğan Güneş Aktaş Yalçın Bulut Keskin Ünal Tekin Avcı Acar Türk Bozkurt"),
  },
  id_ID: {
    label: "Indonesia",
    female: w("Siti Putri Dewi Ayu Sri Nur Fitri Rina Wulan Indah Lestari Ratna Kartika Maya Anisa Aisyah Nabila Zahra Salsabila Citra Dian Intan Mega Novita Yuni Ketut Made Ni Tiara Melati"),
    male: w("Muhammad Ahmad Budi Agus Andi Rizky Dimas Fajar Bayu Hendra Joko Eko Bambang Wahyu Arif Yusuf Rudi Dedi Teguh Bagus Gede Komang Wayan Putu Hasan Ilham Reza Aditya Galih Sutrisno"),
    last: w("Santoso Wijaya Saputra Pratama Kusuma Hidayat Nugroho Setiawan Gunawan Susanto Lestari Wibowo Purnomo Halim Siregar Nasution Lubis Harahap Simanjuntak Sitompul Hutapea Tanjung Sinaga Pangaribuan Wahyudi Rahman Kurniawan Hartono Suryadi Tanoto Salim Hakim Firmansyah Permana Ramadhan"),
  },
  vi: {
    label: "Vietnam",
    female: w("Lan Hoa Mai Hương Linh Ngọc Thảo Trang Phương Anh Hà Thu Hạnh Nhung Yến Vy Quỳnh Trâm Hằng Diệp Chi My Ngân Tuyết Uyên Khánh Nhi Giang Hồng Xuân"),
    male: w("Minh Huy Hùng Dũng Tuấn Nam Long Quân Phong Bảo Khang Đức Thành Trung Hải Sơn Việt Hiếu Phúc Tài Lâm Toàn Thắng Khoa Duy Hoàng Kiên Vinh Tâm Cường"),
    last: w("Nguyễn Trần Lê Phạm Hoàng Huỳnh Phan Vũ Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý Đinh Trương Mai Cao Lương Tạ Đoàn Vương Trịnh"),
    familyFirst: true,
  },
  ru: {
    label: "Russia (Cyrillic)",
    female: w("Анна Мария Анастасия Дарья Екатерина Ольга Татьяна Наталья Елена Ирина Светлана Юлия Ксения Полина Виктория Алиса Софья Вероника Валентина Людмила Галина Надежда Марина Алёна Варвара Ульяна Милана Амина Айгуль Эльвира"),
    male: w("Александр Дмитрий Максим Сергей Андрей Алексей Артём Илья Кирилл Михаил Никита Иван Матвей Егор Роман Владимир Николай Павел Олег Юрий Евгений Виктор Константин Тимур Руслан Марат Арсений Глеб Фёдор Степан"),
    last: w("Иванов Смирнов Кузнецов Попов Васильев Петров Соколов Михайлов Новиков Фёдоров Морозов Волков Алексеев Лебедев Семёнов Егоров Павлов Козлов Степанов Николаев Орлов Андреев Макаров Никитин Захаров Зайцев Соловьёв Борисов Яковлев Григорьев"),
    lastFemale: w("Иванова Смирнова Кузнецова Попова Васильева Петрова Соколова Михайлова Новикова Фёдорова Морозова Волкова Алексеева Лебедева Семёнова Егорова Павлова Козлова Степанова Николаева Орлова Андреева Макарова Никитина Захарова Зайцева Соловьёва Борисова Яковлева Григорьева"),
  },
  ja: {
    label: "Japan (Japanese script)",
    female: w("陽葵 凛 結菜 芽依 葵 紬 澪 莉子 結衣 杏 美咲 さくら 優花 花子 陽菜 由美 恵子 直美 智子 真由美 愛 舞 彩 千尋 美穂 菜々子 遥 楓 琴音 ひなた"),
    male: w("蓮 湊 陽翔 蒼 樹 大翔 悠真 碧 朝陽 律 翔太 大輔 健太 拓海 翼 誠 浩 隆 健一 達也 和也 直樹 亮 優斗 颯太 海斗 陸 隼人 一郎 慎吾"),
    last: w("佐藤 鈴木 高橋 田中 伊藤 渡辺 山本 中村 小林 加藤 吉田 山田 佐々木 山口 松本 井上 木村 林 斎藤 清水 山崎 森 池田 橋本 阿部 石川 山下 中島 石井 小川"),
    familyFirst: true,
  },
  ko: {
    label: "Korea (Hangul)",
    female: w("서연 서윤 지우 하윤 민서 지유 윤서 채원 수아 지민 은지 수빈 예린 다은 하은 지아 소율 유나 민지 혜진 은영 미경 지현 수진 정희 영미 현주 나연 보람 세영"),
    male: w("민준 서준 도윤 예준 시우 하준 주원 지호 지후 준우 현우 건우 우진 선우 민재 성민 동현 지훈 준호 상현 영수 정우 태현 승민 재현 진우 성훈 민혁 용준 경호"),
    last: w("김 이 박 최 정 강 조 윤 장 임 한 오 서 신 권 황 안 송 류 전 홍 고 문 양 손 배 백 허 유 남"),
    familyFirst: true,
  },
  zh_CN: {
    label: "China (Chinese script)",
    female: w("秀英 桂英 秀兰 玉兰 丽 静 敏 燕 婷 雪 芳 娜 欣怡 梓涵 诗涵 子涵 雨涵 佳怡 可欣 一诺 思琪 晓雯 美玲 海燕 慧 琳 萱 若曦 雨桐 语嫣"),
    male: w("伟 强 磊 军 洋 勇 杰 涛 斌 超 明 刚 平 辉 鹏 浩然 子轩 宇轩 梓豪 俊杰 博文 天佑 一鸣 志强 建国 国华 晨 昊天 嘉懿 子墨"),
    last: w("王 李 张 刘 陈 杨 黄 赵 吴 周 徐 孙 马 朱 胡 郭 何 林 高 罗 郑 梁 谢 宋 唐 许 韩 冯 邓 曹"),
    familyFirst: true,
  },
  ar: {
    label: "Arabic",
    female: w("فاطمة مريم عائشة زينب نور سارة ليلى هدى أمل رنا ريم سلمى ياسمين دانة لينا جنى ملك رهف حلا شهد آمنة خديجة سمية هالة منى نادية رقية بسمة غادة لمى"),
    male: w("محمد أحمد علي عمر يوسف إبراهيم خالد حسن حسين عبدالله عبدالرحمن مصطفى طارق سامي كريم فيصل ماجد سعيد ياسر زياد حمزة بلال آدم إياد نبيل رامي وليد هشام جمال أنس"),
    last: w("العلي الحسن المصري الخطيب الحداد النجار السعيد الشامي العمري البغدادي الأنصاري الهاشمي القحطاني الزهراني الشهري التميمي العتيبي الدوسري المالكي الحربي حداد خليل سليمان منصور عيسى يوسف عباس نصر صالح جابر"),
  },
};

export type Sex = "any" | "female" | "male";
export type NameFormat = "full" | "first" | "last" | "lastFirst" | "initials";

/** Random integer in [0, max). */
export type Rng = (max: number) => number;

/**
 * The website's generator (RandomNameGenerator.tsx) on these lists: pick a sex
 * (or either, 50/50), a first and a last name, and format them. Family-name-first
 * regions (East Asian) join "Last First" with no space for CJK scripts.
 */
export function generateNames(regionId: string, sex: Sex, format: NameFormat, count: number, unique: boolean, rng: Rng): string[] {
  const r = REGIONS[regionId] ?? REGIONS.en_US;
  const out: string[] = [];
  const seen = new Set<string>();
  let guard = 0;
  const pick = <T,>(xs: T[]) => xs[rng(xs.length)];
  const cjk = regionId === "ja" || regionId === "ko" || regionId === "zh_CN";
  while (out.length < count && guard++ < count * 30) {
    const s = sex === "any" ? (rng(2) ? "female" : "male") : sex;
    const first = pick(s === "female" ? r.female : r.male);
    const last = pick(s === "female" && r.lastFemale ? r.lastFemale : r.last);
    const name =
      format === "first"
        ? first
        : format === "last"
          ? last
          : format === "lastFirst"
            ? `${last}, ${first}`
            : format === "initials"
              ? `${[...first][0]}. ${last}`
              : r.familyFirst
                ? cjk
                  ? `${last}${first}`
                  : `${last} ${first}`
                : `${first} ${last}`;
    if (unique && seen.has(name)) continue;
    seen.add(name);
    out.push(name);
  }
  return out;
}

/** Default region from the phone's region code, like the website's browser-language default. */
export function defaultRegion(regionCode: string | null | undefined): string {
  return regionCode === "IN" ? "en_IN" : regionCode === "GB" ? "en_GB" : "en_US";
}

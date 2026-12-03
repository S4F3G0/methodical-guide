import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const chapter = await prisma.chapter.upsert({
    where: { id: "demo-chapter-1" },
    update: {},
    create: {
      id: "demo-chapter-1",
      title: "Введение в Adobe Photoshop и основы растровой графики",
      description: "Растровая графика, цветовые модели, интерфейс, форматы файлов",
      order: 1,
      theoryBlocks: {
        create: [
          {
            title: "Ключевые темы",
            order: 1,
            content: `## Ключевые темы

- Растровая vs векторная графика: принципы формирования изображения
- Цветовые модели: **RGB** (экран), **CMYK** (печать), Grayscale, Lab
- Разрешение изображения (ppi): 300 ppi для печати, 72 ppi для экрана
- Интерфейс Photoshop: инструменты, слои, история
- Форматы: PSD, JPEG, PNG, TIFF, PDF

## Краткий конспект

Растровое изображение — это сетка пикселей. При масштабировании растр теряет качество, но позволяет работать с фотографиями.`,
            sources: [
              { title: "Adobe Help — инструменты", url: "https://helpx.adobe.com/ru/photoshop/using/tools.html" },
            ],
          },
        ],
      },
      practiceBlocks: {
        create: [
          {
            title: "Практическая работа №1 «Знакомство с интерфейсом»",
            goal: "Освоить базовые инструменты и создать визитную карточку",
            order: 1,
            steps: [
              "Создать документ 90×50 мм, разрешение 300 ppi, CMYK",
              "Инструментом «Прямоугольник» создать фоновую плашку",
              "Добавить текст: название кружка, ФИО педагога, контакты",
              "Сохранить в PSD и экспортировать в JPEG и PNG",
            ],
            sources: [],
          },
        ],
      },
      tests: {
        create: [
          {
            title: "Контрольное тестирование (глава 1)",
            passScore: 60,
            order: 1,
            questions: {
              create: [
                {
                  text: "Какой формат файла сохраняет слои и позволяет продолжить редактирование?",
                  order: 1,
                  options: {
                    create: [
                      { text: "JPEG", isCorrect: false },
                      { text: "PNG", isCorrect: false },
                      { text: "PSD", isCorrect: true },
                      { text: "TIFF", isCorrect: false },
                    ],
                  },
                },
                {
                  text: "Какое разрешение рекомендуется для подготовки макета к печати?",
                  order: 2,
                  options: {
                    create: [
                      { text: "72 ppi", isCorrect: false },
                      { text: "150 ppi", isCorrect: false },
                      { text: "300 ppi", isCorrect: true },
                      { text: "600 ppi", isCorrect: false },
                    ],
                  },
                },
                {
                  text: "Какая цветовая модель используется для экранного отображения?",
                  order: 3,
                  options: {
                    create: [
                      { text: "RGB", isCorrect: true },
                      { text: "CMYK", isCorrect: false },
                      { text: "Grayscale", isCorrect: false },
                      { text: "HSB", isCorrect: false },
                    ],
                  },
                },
                {
                  text: "Где отображается структура документа в Photoshop?",
                  order: 4,
                  options: {
                    create: [
                      { text: "Панель «История»", isCorrect: false },
                      { text: "Панель «Слои»", isCorrect: true },
                      { text: "Панель «Пути»", isCorrect: false },
                      { text: "Панель «Цвет»", isCorrect: false },
                    ],
                  },
                },
                {
                  text: "Какой инструмент используется для создания векторных фигур?",
                  order: 5,
                  options: {
                    create: [
                      { text: "Кисть (B)", isCorrect: false },
                      { text: "Ластик (E)", isCorrect: false },
                      { text: "Фигуры (U)", isCorrect: true },
                      { text: "Палец (R)", isCorrect: false },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  });
  console.log("Demo chapter created:", chapter.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

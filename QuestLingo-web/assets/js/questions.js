/**
 * QuestLingo - Ngân hàng câu hỏi A0-B2, Kiến thức nhanh, Flashcard, Ghép thẻ & Nghe hiểu (Phần của Hiếu)
 * Nhóm 2 - Nhập môn CNTT_CS_02
 */
(function (root) {
  "use strict";

  function makeFallbackSVG(emoji, label) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="240" viewBox="0 0 600 240">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#e8f4fd"/><stop offset="100%" stop-color="#dfe9ff"/>' +
      "</linearGradient></defs>" +
      '<rect width="600" height="240" fill="url(#g)"/>' +
      '<text x="300" y="120" font-size="72" text-anchor="middle" dominant-baseline="middle">' + emoji + "</text>" +
      '<text x="300" y="190" font-size="20" font-family="Segoe UI, sans-serif" font-weight="700" fill="#2d3436" text-anchor="middle">' + label + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  const QUESTIONS_DATA = [
    // ================= A0 (Làm quen cơ bản) =================
    {
      id: "a0-01",
      topic: "daily",
      level: "A0",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "hello",
      meaning: "xin chào",
      example: "Hello! My name is Lan.",
      question: "Khi mới gặp một người bạn vào buổi sáng, bạn nói gì?",
      image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("👋", "Hello"),
      options: ["Hello", "Goodbye", "Sorry", "Thanks"],
      answer: "Hello",
      explanation: "Hello = xin chào (dùng khi gặp mặt); Goodbye = tạm biệt."
    },
    {
      id: "a0-02",
      topic: "daily",
      level: "A0",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "apple",
      meaning: "quả táo",
      example: "I eat an apple every day.",
      question: "Từ nào mô tả chính xác quả táo trong tiếng Anh?",
      image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🍎", "Apple"),
      options: ["Banana", "Apple", "Orange", "Mango"],
      answer: "Apple",
      explanation: "Apple = quả táo; Banana = chuối, Orange = cam, Mango = xoài."
    },
    {
      id: "a0-03",
      topic: "daily",
      level: "A0",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "book",
      meaning: "quyển sách",
      example: "This is my English book.",
      question: "I read a ___ before going to bed.",
      image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("📖", "Book"),
      options: ["book", "chair", "shoe", "spoon"],
      answer: "book",
      explanation: "book = quyển sách; read a book = đọc sách."
    },
    {
      id: "a0-04",
      topic: "daily",
      level: "A0",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "water",
      meaning: "nước uống",
      example: "Please give me a glass of water.",
      question: "I am thirsty. I want to drink some ___.",
      image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("💧", "Water"),
      options: ["water", "bread", "paper", "music"],
      answer: "water",
      explanation: "water = nước; drink water = uống nước."
    },

    // ================= A1 (Sơ cấp) =================
    {
      id: "a1-01",
      topic: "travel",
      level: "A1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "airport",
      meaning: "sân bay",
      example: "We arrive at the airport at 7 AM.",
      question: "We go to the ___ to take a plane.",
      image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("✈️", "Airport"),
      options: ["airport", "school", "kitchen", "market"],
      answer: "airport",
      explanation: "airport = sân bay, nơi hành khách làm thủ tục và lên máy bay."
    },
    {
      id: "a1-02",
      topic: "travel",
      level: "A1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "passport",
      meaning: "hộ chiếu",
      example: "Don't forget your passport at home.",
      question: "You need a ___ when you travel to another country.",
      image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🛂", "Passport"),
      options: ["passport", "notebook", "pillow", "umbrella"],
      answer: "passport",
      explanation: "passport = hộ chiếu, giấy tờ bắt buộc khi xuất nhập cảnh."
    },
    {
      id: "a1-03",
      topic: "travel",
      level: "A1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "hotel",
      meaning: "khách sạn",
      example: "Our hotel is near the beach.",
      question: "Where do tourists usually stay overnight during a trip?",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🏨", "Hotel"),
      options: ["Hotel", "Hospital", "Factory", "Library"],
      answer: "Hotel",
      explanation: "Hotel = khách sạn, nơi lưu trú phổ biến cho khách du lịch."
    },
    {
      id: "a1-04",
      topic: "travel",
      level: "A1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "ticket",
      meaning: "vé tàu / máy bay",
      example: "I bought a train ticket online.",
      question: "I bought a train ___ to Da Nang yesterday.",
      image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🎫", "Ticket"),
      options: ["ticket", "menu", "key", "bill"],
      answer: "ticket",
      explanation: "ticket = vé (vé tàu, vé máy bay, vé xe)."
    },

    // ================= A2 (Tiền trung cấp) =================
    {
      id: "a2-01",
      topic: "travel",
      level: "A2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "beach",
      meaning: "bãi biển",
      example: "Last summer, we went to the beach.",
      question: "Last summer, our family ___ to Nha Trang by car.",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🏖️", "Beach"),
      options: ["go", "went", "goes", "going"],
      answer: "went",
      explanation: "'Last summer' là dấu hiệu thì quá khứ đơn, động từ 'go' chuyển thành 'went'."
    },
    {
      id: "a2-02",
      topic: "travel",
      level: "A2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "bus stop",
      meaning: "trạm xe buýt",
      example: "The bus stop is across the street.",
      question: "Excuse me, could you tell me the ___ to the nearest bus stop?",
      image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🚌", "Bus Stop"),
      options: ["way", "price", "time", "name"],
      answer: "way",
      explanation: "'tell me the way to...' = chỉ cho tôi đường đi tới..."
    },
    {
      id: "a2-03",
      topic: "travel",
      level: "A2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "luggage",
      meaning: "hành lý",
      example: "Please keep your luggage with you.",
      question: "Don't forget to pack your ___ before going to the airport.",
      image: "https://images.unsplash.com/photo-1553531384-cc64ac80f931?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🧳", "Luggage"),
      options: ["luggage", "homework", "furniture", "kitchen"],
      answer: "luggage",
      explanation: "luggage = hành lý mang theo khi đi du lịch (danh từ không đếm được)."
    },
    {
      id: "a2-04",
      topic: "travel",
      level: "A2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "schedule",
      meaning: "lịch trình",
      example: "The train leaves at 8 AM on schedule.",
      question: "The train ___ at 8:00 AM every morning.",
      image: "https://images.unsplash.com/photo-1515165562839-978bbcf18277?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🚆", "Schedule"),
      options: ["leaves", "leave", "leaving", "left"],
      answer: "leaves",
      explanation: "Lịch trình tàu xe cố định dùng thì hiện tại đơn; chủ ngữ 'The train' số ít nên thêm -s."
    },

    // ================= B1 (Trung cấp) =================
    {
      id: "b1-01",
      topic: "study",
      level: "B1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "deadline",
      meaning: "hạn chót",
      example: "We must finish the report before the deadline.",
      question: "We need to submit the project before Friday's ___.",
      image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("⏰", "Deadline"),
      options: ["deadline", "vacation", "hobby", "reward"],
      answer: "deadline",
      explanation: "deadline = hạn chót phải hoàn thành công việc hoặc bài tập."
    },
    {
      id: "b1-02",
      topic: "daily",
      level: "B1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "environment",
      meaning: "môi trường",
      example: "Planting trees helps protect the environment.",
      question: "Recycling plastic bottles helps protect the ___.",
      image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🌱", "Environment"),
      options: ["environment", "entertainment", "furniture", "equipment"],
      answer: "environment",
      explanation: "protect the environment = bảo vệ môi trường."
    },
    {
      id: "b1-03",
      topic: "study",
      level: "B1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "improve",
      meaning: "cải thiện",
      example: "Playing games helps improve my vocabulary.",
      question: "If you practice speaking daily, your English ___ quickly.",
      image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("📈", "Improve"),
      options: ["will improve", "improved", "improving", "would improve"],
      answer: "will improve",
      explanation: "Câu điều kiện loại 1 (có thể xảy ra ở hiện tại/tương lai): If + S + V(s/es), S + will + V."
    },
    {
      id: "b1-04",
      topic: "work",
      level: "B1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "experience",
      meaning: "kinh nghiệm",
      example: "She has two years of teaching experience.",
      question: "She ___ in this technology company for three years.",
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("💼", "Experience"),
      options: ["has worked", "worked", "works", "is working"],
      answer: "has worked",
      explanation: "'for three years' diễn tả hành động bắt đầu trong quá khứ và kéo dài tới hiện tại -> dùng hiện tại hoàn thành (has worked)."
    },

    // ================= B2 (Trung cấp trên) =================
    {
      id: "b2-01",
      topic: "work",
      level: "B2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "efficient",
      meaning: "hiệu quả, tối ưu",
      example: "This app is an efficient way to review words.",
      question: "Using flashcards is a very ___ method for memorizing new vocabulary.",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("⚡", "Efficient"),
      options: ["efficient", "fragile", "careless", "crowded"],
      answer: "efficient",
      explanation: "efficient = hiệu quả, tiết kiệm thời gian và công sức."
    },
    {
      id: "b2-02",
      topic: "work",
      level: "B2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "collaborate",
      meaning: "hợp tác, cộng tác",
      example: "Team members collaborate to finish the project.",
      question: "Several universities decided to ___ on this AI research project.",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🤝", "Collaborate"),
      options: ["collaborate", "hesitate", "complain", "postpone"],
      answer: "collaborate",
      explanation: "collaborate (on something) = hợp tác cùng nhau thực hiện một dự án."
    },
    {
      id: "b2-03",
      topic: "study",
      level: "B2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "consistent",
      meaning: "kiên trì, nhất quán",
      example: "Consistent practice leads to better results.",
      question: "Despite ___ busy schedules, they still practice English every evening.",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🎯", "Consistent"),
      options: ["having", "have", "had", "to have"],
      answer: "having",
      explanation: "Sau giới từ 'Despite' (mặc dù) ta dùng danh từ hoặc V-ing (Despite having...)."
    },
    {
      id: "b2-04",
      topic: "work",
      level: "B2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "perspective",
      meaning: "góc nhìn, quan điểm",
      example: "Travel gives you a new perspective on life.",
      question: "Reading international news helps broaden your ___ on global issues.",
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=60",
      fallbackImage: makeFallbackSVG("🌍", "Perspective"),
      options: ["perspective", "ingredient", "destination", "receipt"],
      answer: "perspective",
      explanation: "broaden one's perspective = mở rộng góc nhìn / tầm nhìn."
    },

    // ================= A0 BỔ SUNG (4 Vừa + 4 Khó) =================
    {
      id: "a0-05",
      topic: "daily",
      level: "A0",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "family",
      meaning: "gia đình",
      example: "I love my family very much.",
      question: "My mother, father, and sister are my ___.",
      image: makeFallbackSVG("👨‍👩‍👧‍👦", "Family"),
      fallbackImage: makeFallbackSVG("👨‍👩‍👧‍👦", "Family"),
      options: ["school", "family", "kitchen", "market"],
      answer: "family",
      explanation: "family = gia đình (bao gồm bố, mẹ, anh chị em)."
    },
    {
      id: "a0-06",
      topic: "daily",
      level: "A0",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "breakfast",
      meaning: "bữa sáng",
      example: "We eat breakfast at 7 a.m.",
      question: "Bữa ăn đầu tiên trong ngày tiếng Anh là gì?",
      image: makeFallbackSVG("🍳", "Breakfast"),
      fallbackImage: makeFallbackSVG("🍳", "Breakfast"),
      options: ["dinner", "lunch", "breakfast", "snack"],
      answer: "breakfast",
      explanation: "breakfast = bữa sáng; lunch = bữa trưa; dinner = bữa tối."
    },
    {
      id: "a0-07",
      topic: "study",
      level: "A0",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "teacher",
      meaning: "giáo viên",
      example: "Our teacher is very kind.",
      question: "Who helps students learn in the classroom?",
      image: makeFallbackSVG("👩‍🏫", "Teacher"),
      fallbackImage: makeFallbackSVG("👩‍🏫", "Teacher"),
      options: ["driver", "farmer", "cook", "teacher"],
      answer: "teacher",
      explanation: "teacher = giáo viên; student = học sinh."
    },
    {
      id: "a0-08",
      topic: "daily",
      level: "A0",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "morning",
      meaning: "buổi sáng",
      example: "Good morning, everyone!",
      question: "Khi mặt trời vừa mọc, bạn chào cô giáo là 'Good ___!'",
      image: makeFallbackSVG("🌅", "Morning"),
      fallbackImage: makeFallbackSVG("🌅", "Morning"),
      options: ["night", "morning", "winter", "yesterday"],
      answer: "morning",
      explanation: "Good morning = chào buổi sáng."
    },
    {
      id: "a0-09",
      topic: "daily",
      level: "A0",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "hospital",
      meaning: "bệnh viện",
      example: "My uncle works in a hospital.",
      question: "When you are very sick, you go to the ___.",
      image: makeFallbackSVG("🏥", "Hospital"),
      fallbackImage: makeFallbackSVG("🏥", "Hospital"),
      options: ["library", "bakery", "hospital", "garden"],
      answer: "hospital",
      explanation: "hospital = bệnh viện; sick = bị ốm."
    },
    {
      id: "a0-10",
      topic: "daily",
      level: "A0",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "umbrella",
      meaning: "cái ô (dù)",
      example: "Take an umbrella because it is raining.",
      question: "It is raining outside. Please bring your ___.",
      image: makeFallbackSVG("☂️", "Umbrella"),
      fallbackImage: makeFallbackSVG("☂️", "Umbrella"),
      options: ["umbrella", "pillow", "pencil", "mirror"],
      answer: "umbrella",
      explanation: "umbrella = cái ô / cây dù, dùng khi trời mưa."
    },
    {
      id: "a0-11",
      topic: "daily",
      level: "A0",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "neighbor",
      meaning: "hàng xóm",
      example: "My neighbor is friendly and helpful.",
      question: "Người sống ngay cạnh nhà bạn được gọi là gì?",
      image: makeFallbackSVG("🏡", "Neighbor"),
      fallbackImage: makeFallbackSVG("🏡", "Neighbor"),
      options: ["tourist", "doctor", "captain", "neighbor"],
      answer: "neighbor",
      explanation: "neighbor = hàng xóm / người láng giềng."
    },
    {
      id: "a0-12",
      topic: "study",
      level: "A0",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "dictionary",
      meaning: "từ điển",
      example: "Use a dictionary to check new words.",
      question: "I do not know this word. Let me check the ___.",
      image: makeFallbackSVG("📚", "Dictionary"),
      fallbackImage: makeFallbackSVG("📚", "Dictionary"),
      options: ["blanket", "dictionary", "calendar", "basket"],
      answer: "dictionary",
      explanation: "dictionary = từ điển, dùng để tra nghĩa từ mới."
    },

    // ================= A1 BỔ SUNG (4 Vừa + 4 Khó) =================
    {
      id: "a1-05",
      topic: "travel",
      level: "A1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "subway",
      meaning: "tàu điện ngầm",
      example: "We take the subway to the city center.",
      question: "Which transport runs underground in big cities?",
      image: makeFallbackSVG("🚇", "Subway"),
      fallbackImage: makeFallbackSVG("🚇", "Subway"),
      options: ["bicycle", "subway", "ferry", "scooter"],
      answer: "subway",
      explanation: "subway = tàu điện ngầm (ở Anh thường gọi là underground/tube)."
    },
    {
      id: "a1-06",
      topic: "daily",
      level: "A1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "supermarket",
      meaning: "siêu thị",
      example: "She buys vegetables at the supermarket.",
      question: "Where do you usually buy food, milk, and soap in one place?",
      image: makeFallbackSVG("🛒", "Supermarket"),
      fallbackImage: makeFallbackSVG("🛒", "Supermarket"),
      options: ["stadium", "museum", "supermarket", "cinema"],
      answer: "supermarket",
      explanation: "supermarket = siêu thị."
    },
    {
      id: "a1-07",
      topic: "daily",
      level: "A1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "recipe",
      meaning: "công thức nấu ăn",
      example: "This pho recipe is easy to follow.",
      question: "Để nấu một món mới đúng cách, bạn cần xem hướng dẫn nào?",
      image: makeFallbackSVG("🍲", "Recipe"),
      fallbackImage: makeFallbackSVG("🍲", "Recipe"),
      options: ["receipt", "ticket", "map", "recipe"],
      answer: "recipe",
      explanation: "recipe = công thức nấu ăn; receipt = hóa đơn mua hàng."
    },
    {
      id: "a1-08",
      topic: "study",
      level: "A1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "library",
      meaning: "thư viện",
      example: "I study quietly in the library.",
      question: "You should be quiet when you read books inside the ___.",
      image: makeFallbackSVG("🏛️", "Library"),
      fallbackImage: makeFallbackSVG("🏛️", "Library"),
      options: ["library", "bakery", "garage", "kitchen"],
      answer: "library",
      explanation: "library = thư viện."
    },
    {
      id: "a1-09",
      topic: "travel",
      level: "A1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "platform",
      meaning: "sân ga",
      example: "The train leaves from platform 4.",
      question: "Where do passengers wait to get on the train?",
      image: makeFallbackSVG("🚆", "Platform"),
      fallbackImage: makeFallbackSVG("🚆", "Platform"),
      options: ["ceiling", "platform", "balcony", "kitchen"],
      answer: "platform",
      explanation: "platform = sân ga (nơi hành khách chờ lên tàu hỏa/tàu điện)."
    },
    {
      id: "a1-10",
      topic: "daily",
      level: "A1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "appointment",
      meaning: "cuộc hẹn",
      example: "I have a dental appointment at 9 a.m.",
      question: "You must book an ___ before visiting the dentist.",
      image: makeFallbackSVG("📅", "Appointment"),
      fallbackImage: makeFallbackSVG("📅", "Appointment"),
      options: ["luggage", "menu", "appointment", "blanket"],
      answer: "appointment",
      explanation: "appointment = cuộc hẹn (với bác sĩ, nha sĩ, đối tác)."
    },
    {
      id: "a1-11",
      topic: "daily",
      level: "A1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "pharmacy",
      meaning: "nhà thuốc",
      example: "Buy the medicine at the pharmacy near here.",
      question: "Where can you buy medicine when you have a headache?",
      image: makeFallbackSVG("💊", "Pharmacy"),
      fallbackImage: makeFallbackSVG("💊", "Pharmacy"),
      options: ["pharmacy", "theater", "gallery", "harbor"],
      answer: "pharmacy",
      explanation: "pharmacy = nhà thuốc / hiệu thuốc."
    },
    {
      id: "a1-12",
      topic: "daily",
      level: "A1",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "receipt",
      meaning: "hóa đơn",
      example: "Please keep the receipt after paying.",
      question: "Tờ giấy xác nhận bạn đã thanh toán ở cửa hàng gọi là gì?",
      image: makeFallbackSVG("🧾", "Receipt"),
      fallbackImage: makeFallbackSVG("🧾", "Receipt"),
      options: ["notebook", "passport", "calendar", "receipt"],
      answer: "receipt",
      explanation: "receipt = hóa đơn / biên lai (chữ 'p' là âm câm)."
    },

    // ================= A2 BỔ SUNG (4 Dễ + 4 Khó) =================
    {
      id: "a2-05",
      topic: "daily",
      level: "A2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "weather",
      meaning: "thời tiết",
      example: "The weather is sunny and warm today.",
      question: "What is the ___ like in Da Nang today?",
      image: makeFallbackSVG("⛅", "Weather"),
      fallbackImage: makeFallbackSVG("⛅", "Weather"),
      options: ["season", "weather", "hobby", "ticket"],
      answer: "weather",
      explanation: "What is the weather like? = Thời tiết hôm nay thế nào?"
    },
    {
      id: "a2-06",
      topic: "daily",
      level: "A2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "hobby",
      meaning: "sở thích",
      example: "My favorite hobby is playing badminton.",
      question: "Painting and reading in your free time are examples of a ___.",
      image: makeFallbackSVG("🎨", "Hobby"),
      fallbackImage: makeFallbackSVG("🎨", "Hobby"),
      options: ["bill", "map", "hobby", "rule"],
      answer: "hobby",
      explanation: "hobby = sở thích, hoạt động làm khi rảnh rỗi."
    },
    {
      id: "a2-07",
      topic: "travel",
      level: "A2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "map",
      meaning: "bản đồ",
      example: "Look at the map to find the museum.",
      question: "We are lost! Let us open a ___ on the phone.",
      image: makeFallbackSVG("🗺️", "Map"),
      fallbackImage: makeFallbackSVG("🗺️", "Map"),
      options: ["map", "menu", "key", "hat"],
      answer: "map",
      explanation: "map = bản đồ (dùng để tìm đường đi)."
    },
    {
      id: "a2-08",
      topic: "study",
      level: "A2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "homework",
      meaning: "bài tập về nhà",
      example: "I finish my homework before watching TV.",
      question: "Bài tập thầy cô giao mang về làm gọi là gì?",
      image: makeFallbackSVG("📝", "Homework"),
      fallbackImage: makeFallbackSVG("📝", "Homework"),
      options: ["journey", "concert", "picnic", "homework"],
      answer: "homework",
      explanation: "homework = bài tập về nhà (danh từ không đếm được)."
    },
    {
      id: "a2-09",
      topic: "travel",
      level: "A2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "souvenir",
      meaning: "quà lưu niệm",
      example: "I bought a small souvenir for my sister.",
      question: "Tourists often buy a ___ to remember a trip.",
      image: makeFallbackSVG("🎁", "Souvenir"),
      fallbackImage: makeFallbackSVG("🎁", "Souvenir"),
      options: ["deadline", "souvenir", "battery", "engine"],
      answer: "souvenir",
      explanation: "souvenir = quà lưu niệm mua trong chuyến du lịch."
    },
    {
      id: "a2-10",
      topic: "travel",
      level: "A2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "reservation",
      meaning: "sự đặt chỗ trước",
      example: "We made a dinner reservation for four people.",
      question: "Call the restaurant early to make a ___ for tonight.",
      image: makeFallbackSVG("🍽️", "Reservation"),
      fallbackImage: makeFallbackSVG("🍽️", "Reservation"),
      options: ["direction", "complaint", "reservation", "signature"],
      answer: "reservation",
      explanation: "make a reservation = đặt bàn / đặt phòng trước."
    },
    {
      id: "a2-11",
      topic: "daily",
      level: "A2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "crowded",
      meaning: "đông đúc",
      example: "The bus was very crowded this morning.",
      question: "There are too many people here. The market is really ___.",
      image: makeFallbackSVG("👥", "Crowded"),
      fallbackImage: makeFallbackSVG("👥", "Crowded"),
      options: ["crowded", "silent", "empty", "narrow"],
      answer: "crowded",
      explanation: "crowded = đông đúc, chật kín người."
    },
    {
      id: "a2-12",
      topic: "daily",
      level: "A2",
      difficulty: "hard",
      difficultyLabel: "Khó",
      points: 10,
      word: "delicious",
      meaning: "ngon miệng",
      example: "This bowl of bun cha is delicious!",
      question: "Từ nào diễn tả món ăn rất ngon miệng?",
      image: makeFallbackSVG("🍜", "Delicious"),
      fallbackImage: makeFallbackSVG("🍜", "Delicious"),
      options: ["boring", "nervous", "heavy", "delicious"],
      answer: "delicious",
      explanation: "delicious = rất ngon miệng."
    },

    // ================= B1 BỔ SUNG (4 Dễ + 4 Vừa) =================
    {
      id: "b1-05",
      topic: "daily",
      level: "B1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "confident",
      meaning: "tự tin",
      example: "She feels confident when speaking English.",
      question: "After practicing a lot, Nam became more ___ on stage.",
      image: makeFallbackSVG("💪", "Confident"),
      fallbackImage: makeFallbackSVG("💪", "Confident"),
      options: ["sleepy", "confident", "hungry", "absent"],
      answer: "confident",
      explanation: "confident = tự tin vào bản thân."
    },
    {
      id: "b1-06",
      topic: "study",
      level: "B1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "habit",
      meaning: "thói quen",
      example: "Reading every night is a good habit.",
      question: "Learning 5 new words daily is a useful study ___.",
      image: makeFallbackSVG("🔁", "Habit"),
      fallbackImage: makeFallbackSVG("🔁", "Habit"),
      options: ["accident", "luggage", "habit", "island"],
      answer: "habit",
      explanation: "habit = thói quen lặp lại hằng ngày."
    },
    {
      id: "b1-07",
      topic: "work",
      level: "B1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "advice",
      meaning: "lời khuyên",
      example: "Thank you for your helpful advice.",
      question: "My mentor gave me great ___ about job interviews.",
      image: makeFallbackSVG("💡", "Advice"),
      fallbackImage: makeFallbackSVG("💡", "Advice"),
      options: ["advice", "traffic", "dessert", "curtain"],
      answer: "advice",
      explanation: "advice = lời khuyên (danh từ không đếm được)."
    },
    {
      id: "b1-08",
      topic: "work",
      level: "B1",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "goal",
      meaning: "mục tiêu",
      example: "My goal is to reach B2 level this year.",
      question: "Điều bạn đặt ra để phấn đấu đạt được gọi là gì?",
      image: makeFallbackSVG("🏆", "Goal"),
      fallbackImage: makeFallbackSVG("🏆", "Goal"),
      options: ["bill", "noise", "shadow", "goal"],
      answer: "goal",
      explanation: "goal = mục tiêu; set a goal = đặt ra mục tiêu."
    },
    {
      id: "b1-09",
      topic: "daily",
      level: "B1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "opportunity",
      meaning: "cơ hội",
      example: "This internship is a great opportunity for you.",
      question: "Joining an English club gives you an ___ to speak more.",
      image: makeFallbackSVG("🚀", "Opportunity"),
      fallbackImage: makeFallbackSVG("🚀", "Opportunity"),
      options: ["injury", "opportunity", "complaint", "mistake"],
      answer: "opportunity",
      explanation: "opportunity = cơ hội tốt để học hỏi hoặc phát triển."
    },
    {
      id: "b1-10",
      topic: "study",
      level: "B1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "concentrate",
      meaning: "tập trung",
      example: "Please be quiet so I can concentrate on my exam.",
      question: "Turn off phone notifications so you can ___ on studying.",
      image: makeFallbackSVG("🎧", "Concentrate"),
      fallbackImage: makeFallbackSVG("🎧", "Concentrate"),
      options: ["whisper", "borrow", "concentrate", "celebrate"],
      answer: "concentrate",
      explanation: "concentrate on + V-ing/N = tập trung vào việc gì."
    },
    {
      id: "b1-11",
      topic: "daily",
      level: "B1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "recycle",
      meaning: "tái chế",
      example: "We should recycle plastic bottles and paper.",
      question: "To protect the planet, remember to ___ plastic bottles.",
      image: makeFallbackSVG("♻️", "Recycle"),
      fallbackImage: makeFallbackSVG("♻️", "Recycle"),
      options: ["recycle", "destroy", "ignore", "freeze"],
      answer: "recycle",
      explanation: "recycle = tái chế rác thải thành vật dụng mới."
    },
    {
      id: "b1-12",
      topic: "work",
      level: "B1",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "responsibility",
      meaning: "trách nhiệm",
      example: "It is my responsibility to test the code.",
      question: "Taking care of your assigned task is a key ___.",
      image: makeFallbackSVG("📋", "Responsibility"),
      fallbackImage: makeFallbackSVG("📋", "Responsibility"),
      options: ["holiday", "signature", "suitcase", "responsibility"],
      answer: "responsibility",
      explanation: "responsibility = trách nhiệm, bổn phận trong công việc/học tập."
    },

    // ================= B2 BỔ SUNG (4 Dễ + 4 Vừa) =================
    {
      id: "b2-05",
      topic: "work",
      level: "B2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "flexible",
      meaning: "linh hoạt",
      example: "Remote work offers flexible hours.",
      question: "A ___ schedule lets students study when they are most awake.",
      image: makeFallbackSVG("🤸", "Flexible"),
      fallbackImage: makeFallbackSVG("🤸", "Flexible"),
      options: ["rigid", "flexible", "broken", "fragile"],
      answer: "flexible",
      explanation: "flexible = linh hoạt, dễ điều chỉnh theo hoàn cảnh."
    },
    {
      id: "b2-06",
      topic: "daily",
      level: "B2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "reliable",
      meaning: "đáng tin cậy",
      example: "She is a reliable teammate who always delivers on time.",
      question: "Choose a ___ source when researching facts for your essay.",
      image: makeFallbackSVG("🛡️", "Reliable"),
      fallbackImage: makeFallbackSVG("🛡️", "Reliable"),
      options: ["careless", "distant", "reliable", "noisy"],
      answer: "reliable",
      explanation: "reliable = đáng tin cậy (nguồn tin, người bạn, hệ thống)."
    },
    {
      id: "b2-07",
      topic: "work",
      level: "B2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "feedback",
      meaning: "phản hồi, góp ý",
      example: "The teacher gave useful feedback on our slides.",
      question: "Honest ___ helps our team improve the website quickly.",
      image: makeFallbackSVG("💬", "Feedback"),
      fallbackImage: makeFallbackSVG("💬", "Feedback"),
      options: ["feedback", "receipt", "suitcase", "shelter"],
      answer: "feedback",
      explanation: "feedback = ý kiến phản hồi, góp ý (không đếm được)."
    },
    {
      id: "b2-08",
      topic: "study",
      level: "B2",
      difficulty: "easy",
      difficultyLabel: "Dễ",
      points: 10,
      word: "strategy",
      meaning: "chiến lược",
      example: "Spaced repetition is a smart learning strategy.",
      question: "A clear ___ makes preparing for final exams much easier.",
      image: makeFallbackSVG("♟️", "Strategy"),
      fallbackImage: makeFallbackSVG("♟️", "Strategy"),
      options: ["blanket", "accident", "platform", "strategy"],
      answer: "strategy",
      explanation: "strategy = chiến lược, kế hoạch dài hạn để đạt mục tiêu."
    },
    {
      id: "b2-09",
      topic: "daily",
      level: "B2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "sustainable",
      meaning: "bền vững",
      example: "Solar power is a sustainable source of energy.",
      question: "Using clean energy supports ___ economic growth.",
      image: makeFallbackSVG("🌱", "Sustainable"),
      fallbackImage: makeFallbackSVG("🌱", "Sustainable"),
      options: ["temporary", "sustainable", "ordinary", "accidental"],
      answer: "sustainable",
      explanation: "sustainable = bền vững, không gây hại tài nguyên tương lai."
    },
    {
      id: "b2-10",
      topic: "work",
      level: "B2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "negotiate",
      meaning: "đàm phán, thương lượng",
      example: "They met to negotiate the project deadline.",
      question: "Both sides need to ___ carefully to reach a fair agreement.",
      image: makeFallbackSVG("🤝", "Negotiate"),
      fallbackImage: makeFallbackSVG("🤝", "Negotiate"),
      options: ["complain", "postpone", "negotiate", "memorize"],
      answer: "negotiate",
      explanation: "negotiate = đàm phán, thương lượng để thống nhất điều khoản."
    },
    {
      id: "b2-11",
      topic: "study",
      level: "B2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "crucial",
      meaning: "tối quan trọng",
      example: "Testing is crucial before releasing a web app.",
      question: "Checking user input is ___ for keeping a website secure.",
      image: makeFallbackSVG("🔑", "Crucial"),
      fallbackImage: makeFallbackSVG("🔑", "Crucial"),
      options: ["crucial", "minor", "casual", "silent"],
      answer: "crucial",
      explanation: "crucial = cực kỳ quan trọng, mang tính quyết định."
    },
    {
      id: "b2-12",
      topic: "work",
      level: "B2",
      difficulty: "medium",
      difficultyLabel: "Vừa",
      points: 10,
      word: "prioritize",
      meaning: "ưu tiên",
      example: "Learn to prioritize urgent bugs before visual tweaks.",
      question: "When time is short, you must ___ the most important tasks.",
      image: makeFallbackSVG("📌", "Prioritize"),
      fallbackImage: makeFallbackSVG("📌", "Prioritize"),
      options: ["abandon", "whisper", "wander", "prioritize"],
      answer: "prioritize",
      explanation: "prioritize = sắp xếp thứ tự ưu tiên cho công việc."
    }
  ];

  // Mẹo & ví dụ ngắn gọn trước từng mini-game (không nặng lý thuyết)
  const GAME_INTRO_TIPS = {
    1: {
      title: "Chặng 1: Thử Thách Từ Vựng",
      subtitle: "Nắm nhanh nghĩa từ & mẫu câu thường gặp trước khi chọn đáp án A/B/C/D:",
      extraTips: [
        {
          title: "Mẹo thì Quá khứ đơn (A2)",
          detail: "Thấy 'last summer', 'yesterday' -> chia động từ quá khứ (go -> went).",
          example: "Last summer, our family went to Nha Trang."
        },
        {
          title: "Mẹo Câu điều kiện loại 1 (B1)",
          detail: "If + hiện tại đơn, vế sau dùng 'will + V' cho tình huống có thật.",
          example: "If you practice daily, your English will improve."
        }
      ]
    },
    2: {
      title: "Chặng 2: Lật Thẻ Trí Nhớ",
      subtitle: "Ghi nhớ nhanh các cặp từ tiếng Anh – tiếng Việt qua ví dụ ngắn dưới đây:",
      extraTips: [
        {
          title: "Mẹo ghép cặp nhanh",
          detail: "Đọc nhẩm nghĩa tiếng Việt ngay khi lật thẻ đầu tiên để nhớ vị trí nhanh hơn.",
          example: "airport (sân bay) • luggage (hành lý) • deadline (hạn chót)"
        }
      ]
    },
    3: {
      title: "Chặng 3: Thử Thách Nghe Hiểu",
      subtitle: "Nghe kỹ âm đầu và trọng âm của từ (có nút 'Nghe chậm' nếu cần):",
      extraTips: [
        {
          title: "Mẹo nghe từ dài (B1–B2)",
          detail: "Chú ý trọng âm chính của từ, ví dụ: en-VI-ron-ment, col-LA-bo-rate, per-SPEC-tive.",
          example: "Bấm 'Nghe chậm' để nghe rõ từng âm tiết trước khi chọn nghĩa."
        }
      ]
    },
    4: {
      title: "Chặng 4: Vượt Bẫy Từ Vựng",
      subtitle: "Nhảy qua gai nhọn, lưỡi cưa, khối bẫy, laser & cầu năng lượng. Chạm bẫy phải trả lời đúng mới hồi sinh (sai sẽ đổi câu khác)!",
      extraTips: [
        {
          title: "Cách điều khiển",
          detail: "Dùng phím mũi tên (← → ↑), phím A/D/Space hoặc bấm nút Trái / Nhảy / Phải ngay dưới màn hình.",
          example: "Trả lời đúng (+15 điểm & hồi sinh) • Trả lời sai (-1 mạng & đổi câu) • Về cờ đích (+30 điểm)."
        }
      ]
    }
  };

  function shuffleQuestions(list) {
    const arr = Array.isArray(list) ? list.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }

  function filterQuestions(filters) {
    const f = filters || {};
    return QUESTIONS_DATA.filter(function (q) {
      if (f.topic && f.topic !== "all" && q.topic !== f.topic) return false;
      if (f.level && f.level !== "all" && q.level !== f.level) return false;
      if (f.difficulty && f.difficulty !== "all" && q.difficulty !== f.difficulty) return false;
      return true;
    });
  }

  function checkAnswer(questionObj, selectedOption) {
    const isCorrect =
      String(selectedOption || "").trim().toLowerCase() ===
      String(questionObj.answer || "").trim().toLowerCase();
    return {
      isCorrect: isCorrect,
      points: isCorrect ? (questionObj.points || 10) : 0,
      correctAnswer: questionObj.answer,
      explanation: questionObj.explanation || ""
    };
  }

  function calculateTotalScore(results) {
    if (!Array.isArray(results)) return 0;
    return results.reduce(function (sum, item) {
      return sum + (item && item.points ? item.points : 0);
    }, 0);
  }

  function buildQuizSet(opts) {
    const o = opts || {};
    let filtered = filterQuestions(o);
    if (!filtered.length) filtered = QUESTIONS_DATA.slice();
    const shuffled = shuffleQuestions(filtered);
    return o.limit ? shuffled.slice(0, o.limit) : shuffled;
  }

  function getMemoryPairs(pairCount, filters) {
    const count = pairCount || 6;
    let pool = filterQuestions(filters || {});
    if (pool.length < count) pool = QUESTIONS_DATA.slice();
    return shuffleQuestions(pool).slice(0, count).map(function (q) {
      return {
        pairId: q.id,
        word: q.word,
        meaning: q.meaning,
        level: q.level,
        difficultyLabel: q.difficultyLabel,
        explanation: q.explanation
      };
    });
  }

  function getListeningQuestions(opts) {
    const o = opts || {};
    let pool = filterQuestions(o);
    if (pool.length < 4) pool = QUESTIONS_DATA.slice();
    const selected = shuffleQuestions(pool).slice(0, o.limit || pool.length);

    return selected.map(function (q) {
      const distractors = shuffleQuestions(
        QUESTIONS_DATA.filter(function (other) { return other.id !== q.id; })
      ).slice(0, 3).map(function (other) { return other.meaning; });

      return {
        id: q.id,
        level: q.level,
        difficultyLabel: q.difficultyLabel,
        points: q.points,
        word: q.word,
        meaning: q.meaning,
        speakText: q.word,
        question: "Nghe phát âm và chọn nghĩa tiếng Việt đúng:",
        image: q.image,
        fallbackImage: q.fallbackImage,
        options: shuffleQuestions([q.meaning].concat(distractors)),
        answer: q.meaning,
        explanation: q.word + " = " + q.meaning + ". " + q.explanation
      };
    });
  }

  function getFlashcards(filterOrDifficulty) {
    const filters = typeof filterOrDifficulty === "object" && filterOrDifficulty !== null
      ? filterOrDifficulty
      : { difficulty: filterOrDifficulty || "all" };
    const list = filterQuestions(filters);
    return (list.length ? list : QUESTIONS_DATA).map(function (q) {
      return {
        id: q.id,
        level: q.level,
        word: q.word,
        meaning: q.meaning,
        example: q.example,
        difficultyLabel: q.difficultyLabel,
        explanation: q.explanation
      };
    });
  }

  function getGameQuickTips(gameId, filters) {
    const id = gameId || 1;
    const meta = GAME_INTRO_TIPS[id] || GAME_INTRO_TIPS[1];
    let pool = filterQuestions(filters || {});
    if (!pool.length) pool = QUESTIONS_DATA.slice();

    const vocabItems = pool.slice(0, 4).map(function (q) {
      return {
        heading: q.word + " = " + q.meaning,
        badge: q.level + " • " + q.difficultyLabel,
        example: q.example,
        note: q.explanation
      };
    });

    const extra = (meta.extraTips || []).map(function (tip) {
      return {
        heading: tip.title,
        badge: "Mẹo nhanh",
        example: tip.example,
        note: tip.detail
      };
    });

    return {
      title: meta.title,
      subtitle: meta.subtitle,
      items: vocabItems.concat(extra)
    };
  }

  const api = {
    QUESTIONS_DATA: QUESTIONS_DATA,
    shuffleQuestions: shuffleQuestions,
    filterQuestions: filterQuestions,
    checkAnswer: checkAnswer,
    calculateTotalScore: calculateTotalScore,
    buildQuizSet: buildQuizSet,
    getMemoryPairs: getMemoryPairs,
    getListeningQuestions: getListeningQuestions,
    getFlashcards: getFlashcards,
    getGameQuickTips: getGameQuickTips
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.QuestLingoQuestions = api;
})(typeof window !== "undefined" ? window : globalThis);

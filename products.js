// Danh mục 9 sản phẩm thực tế của Chút Ngọt Quê – Châu Bình, Giồng Trôm, Bến Tre
// Chỉ sử dụng hình chụp sản phẩm thật tại cơ sở, tách riêng từng gói 200g, 500g, 1kg

window.PRODUCT_CATEGORIES = [
  { id: "all", name: "Tất cả" },
  { id: "khong-mau", name: "Mứt trắng không màu" },
  { id: "la-dua", name: "Mứt màu lá dứa" },
  { id: "mix-2-mau", name: "Mix 2 màu" }
];

window.PRODUCTS = [
  // ==================== 1. MỨT DỪA SỢI MỎNG KHÔNG MÀU SÊN TAY ====================
  {
    id: "trang-200g",
    name: "Mứt dừa sợi mỏng không màu – Gói dùng thử 200g",
    category: "khong-mau",
    categoryLabel: "Không màu tự nhiên",
    weightText: "200g",
    description: "Cơm dừa Bến Tre bào sợi mỏng, sên tay thủ công với đường cát trắng, ráo đường, giữ màu trắng tự nhiên không tẩy trắng.",
    storageTip: "Cột kín miệng túi sau khi mở; để nơi khô thoáng 15–20 ngày hoặc ngăn mát tủ lạnh 30 ngày.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 35000,
    unit: "Gói dùng thử 200g",
    image: "images/mut-dua-trang-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng không màu sên tay gói dùng thử 200g",
    isSplitImage: false
  },
  {
    id: "trang-500g",
    name: "Mứt dừa sợi mỏng không màu – Gói 500g",
    category: "khong-mau",
    categoryLabel: "Không màu tự nhiên",
    weightText: "500g",
    description: "Sợi mứt dừa trắng tự nhiên, sên lửa nhỏ thơm béo vị dừa quê, không chất bảo quản. Gói 500g vừa dùng cho gia đình.",
    storageTip: "Cột kín miệng túi sau khi mở; để nơi khô thoáng 15–20 ngày hoặc ngăn mát tủ lạnh 30 ngày.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 72000,
    unit: "Gói 500g",
    image: "images/mut-dua-trang-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng không màu sên tay gói 500g",
    isSplitImage: false
  },
  {
    id: "trang-1kg",
    name: "Mứt dừa sợi mỏng không màu – Gói 1kg",
    category: "khong-mau",
    categoryLabel: "Không màu tự nhiên",
    weightText: "1kg",
    description: "Mứt dừa sợi mỏng truyền thống sên tay chuẩn vị Bến Tre, khô ráo không chảy nước. Gói lớn 1kg tiết kiệm hơn.",
    storageTip: "Cột kín miệng túi sau khi mở; để nơi khô thoáng 15–20 ngày hoặc ngăn mát tủ lạnh 30 ngày.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 122000,
    unit: "Gói 1kg",
    image: "images/mut-dua-trang-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng không màu sên tay gói 1kg",
    isSplitImage: false
  },

  // ==================== 2. MỨT DỪA SỢI MỎNG MÀU LÁ DỨA SÊN TAY ====================
  {
    id: "la-dua-200g",
    name: "Mứt dừa sợi mỏng màu lá dứa – Gói dùng thử 200g",
    category: "la-dua",
    categoryLabel: "Màu lá dứa tươi",
    weightText: "200g",
    description: "Sợi dừa mỏng ngâm nước cốt lá dứa tươi hái vườn lên màu xanh tự nhiên, ngọt dịu vừa ăn. Gói nhỏ 200g dễ dùng thử.",
    storageTip: "Tránh nắng trực tiếp để giữ màu lá dứa tự nhiên; cột kín túi sau khi mở.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 35000,
    unit: "Gói dùng thử 200g",
    image: "images/mut-dua-la-dua-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng màu lá dứa sên tay gói dùng thử 200g",
    isSplitImage: false
  },
  {
    id: "la-dua-500g",
    name: "Mứt dừa sợi mỏng màu lá dứa – Gói 500g",
    category: "la-dua",
    categoryLabel: "Màu lá dứa tươi",
    weightText: "500g",
    description: "Mứt dừa sợi mỏng sên tay dậy mùi lá dứa tươi, không dùng hương liệu hay phẩm màu hóa học. Gói 500g dùng cho bàn trà gia đình.",
    storageTip: "Tránh nắng trực tiếp để giữ màu lá dứa tự nhiên; cột kín túi sau khi mở.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 72000,
    unit: "Gói 500g",
    image: "images/mut-dua-la-dua-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng màu lá dứa sên tay gói 500g",
    isSplitImage: false
  },
  {
    id: "la-dua-1kg",
    name: "Mứt dừa sợi mỏng màu lá dứa – Gói 1kg",
    category: "la-dua",
    categoryLabel: "Màu lá dứa tươi",
    weightText: "1kg",
    description: "Mứt dừa sợi mỏng lá dứa sên tay ráo đường, thơm nhẹ tự nhiên. Gói 1kg kinh tế để tiếp khách hoặc biếu người thân.",
    storageTip: "Tránh nắng trực tiếp để giữ màu lá dứa tự nhiên; cột kín túi sau khi mở.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 122000,
    unit: "Gói 1kg",
    image: "images/mut-dua-la-dua-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng màu lá dứa sên tay gói 1kg",
    isSplitImage: false
  },

  // ==================== 3. MỨT DỪA SỢI MỎNG MIX 2 MÀU SÊN TAY ====================
  {
    id: "mix-200g",
    name: "Mứt dừa sợi mỏng mix 2 màu – Gói dùng thử 200g",
    category: "mix-2-mau",
    categoryLabel: "Trắng & lá dứa",
    weightText: "200g",
    description: "Trộn sẵn hai vị mứt dừa trắng không màu và mứt lá dứa tươi trong gói nhỏ 200g để nếm thử cả hai hương vị.",
    storageTip: "Bảo quản nơi khô thoáng 15–20 ngày, đóng kín miệng túi sau mỗi lần dùng.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 35000,
    unit: "Gói dùng thử 200g (Mix 2 màu)",
    image: "images/mut-dua-mix-that.jpg",
    splitImages: [
      "images/mut-dua-trang-that.jpg",
      "images/mut-dua-la-dua-that.jpg"
    ],
    imageAlt: "Mứt dừa sợi mỏng mix 2 màu trắng và lá dứa gói dùng thử 200g",
    isSplitImage: true
  },
  {
    id: "mix-500g",
    name: "Mứt dừa sợi mỏng mix 2 màu – Gói 500g",
    category: "mix-2-mau",
    categoryLabel: "Trắng & lá dứa",
    weightText: "500g",
    description: "Kết hợp mứt dừa trắng truyền thống và mứt lá dứa sên tay trong gói 500g tiện lợi, bày đĩa uống trà đủ cả hai vị.",
    storageTip: "Bảo quản nơi khô thoáng 15–20 ngày, đóng kín miệng túi sau mỗi lần dùng.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 72000,
    unit: "Gói 500g (Mix 2 màu)",
    image: "images/mut-dua-mix-that.jpg",
    splitImages: [
      "images/mut-dua-trang-that.jpg",
      "images/mut-dua-la-dua-that.jpg"
    ],
    imageAlt: "Mứt dừa sợi mỏng mix 2 màu trắng và lá dứa gói 500g",
    isSplitImage: true
  },
  {
    id: "mix-1kg",
    name: "Mứt dừa sợi mỏng mix 2 màu – Gói 1kg",
    category: "mix-2-mau",
    categoryLabel: "Trắng & lá dứa",
    weightText: "1kg",
    description: "Gói lớn 1kg gồm cả mứt dừa trắng không màu và mứt màu lá dứa sên tay, tiết kiệm khi mua cho gia đình hoặc làm quà quê.",
    storageTip: "Bảo quản nơi khô thoáng 15–20 ngày, đóng kín miệng túi sau mỗi lần dùng.",
    origin: "Ấp Bình An, Xã Châu Bình, Huyện Giồng Trôm, Bến Tre",
    price: 122000,
    unit: "Gói 1kg (Mix 2 màu)",
    image: "images/mut-dua-mix-that.jpg",
    splitImages: [
      "images/mut-dua-trang-that.jpg",
      "images/mut-dua-la-dua-that.jpg"
    ],
    imageAlt: "Mứt dừa sợi mỏng mix 2 màu trắng và lá dứa gói 1kg",
    isSplitImage: true
  }
];

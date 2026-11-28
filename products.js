// Danh mục 9 sản phẩm riêng biệt của "Chút Ngọt Quê" – Châu Bình, Giồng Trôm, Bến Tre
// Tách riêng từng trọng lượng: Gói dùng thử 200g (35.000đ), Gói 500g (72.000đ), Gói 1kg (122.000đ)

window.PRODUCT_CATEGORIES = [
  { id: "all", name: "Tất cả sản phẩm", icon: "🥥" },
  { id: "khong-mau", name: "Sợi mỏng không màu", icon: "🤍" },
  { id: "la-dua", name: "Sợi mỏng lá dứa", icon: "🌿" },
  { id: "mix-2-mau", name: "Mix 2 màu", icon: "🎁" }
];

window.PRODUCTS = [
  // ==================== 1. DÒNG SỢI MỎNG KHÔNG MÀU SÊN TAY ====================
  {
    id: "trang-200g",
    name: "Mứt Dừa Sợi Mỏng Không Màu Sên Tay – Gói Dùng Thử 200g",
    category: "khong-mau",
    categoryLabel: "Truyền thống không màu",
    weightText: "Gói dùng thử 200g",
    description: "Cơm dừa Bến Tre bào sợi mỏng vừa ăn, sên tay thủ công giữ sắc trắng tự nhiên, thơm béo dịu nhẹ. Gói nhỏ 200g tiện lợi để thưởng thức thử vị mứt quê.",
    storageTip: "Cột kín miệng túi sau khi mở; để nơi khô thoáng 15–20 ngày hoặc ngăn mát tủ lạnh 30 ngày.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 35000,
    unit: "Gói 200g đóng kín sạch sẽ",
    image: "images/mut-dua-trang-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng không màu sên tay gói dùng thử 200g",
    isSplitImage: false,
    badge: "Gói dùng thử 200g"
  },
  {
    id: "trang-500g",
    name: "Mứt Dừa Sợi Mỏng Không Màu Sên Tay – Gói 500g",
    category: "khong-mau",
    categoryLabel: "Truyền thống không màu",
    weightText: "Gói 500g",
    description: "Sợi mứt dừa trắng ngần tự nhiên không chất tẩy trắng, sên lửa nhỏ ráo đường thơm bùi. Gói 500g vừa vặn cho bàn trà gia đình nhâm nhi mỗi ngày.",
    storageTip: "Cột kín miệng túi sau khi mở; để nơi khô thoáng 15–20 ngày hoặc ngăn mát tủ lạnh 30 ngày.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 72000,
    unit: "Gói 500g tiêu chuẩn gia đình",
    image: "images/mut-dua-trang-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng không màu sên tay gói 500g",
    isSplitImage: false,
    badge: "Gói 500g"
  },
  {
    id: "trang-1kg",
    name: "Mứt Dừa Sợi Mỏng Không Màu Sên Tay – Gói 1kg",
    category: "khong-mau",
    categoryLabel: "Truyền thống không màu",
    weightText: "Gói 1kg",
    description: "Mứt dừa sợi mỏng truyền thống sên tay chuẩn vị Bến Tre xưa, sợi mứt khô ráo không chảy nước. Gói lớn 1kg tiết kiệm cho gia đình đông người hoặc biếu tặng.",
    storageTip: "Cột kín miệng túi sau khi mở; để nơi khô thoáng 15–20 ngày hoặc ngăn mát tủ lạnh 30 ngày.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 122000,
    unit: "Gói 1kg tiết kiệm",
    image: "images/mut-dua-trang-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng không màu sên tay gói 1kg",
    isSplitImage: false,
    badge: "Gói 1kg tiết kiệm"
  },

  // ==================== 2. DÒNG SỢI MỎNG MÀU LÁ DỨA SÊN TAY ====================
  {
    id: "la-dua-200g",
    name: "Mứt Dừa Sợi Mỏng Màu Lá Dứa Sên Tay – Gói Dùng Thử 200g",
    category: "la-dua",
    categoryLabel: "Hương lá dứa tươi",
    weightText: "Gói dùng thử 200g",
    description: "Sợi dừa mỏng ngâm nước cốt lá dứa tươi hái vườn lên sắc xanh dịu tự nhiên, sên tay dậy mùi thơm thoang thoảng. Gói 200g nhỏ gọn dễ dùng thử.",
    storageTip: "Tránh ánh nắng trực tiếp để giữ màu xanh lá dứa tự nhiên; ngon hơn khi dùng kèm trà nóng.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 35000,
    unit: "Gói 200g đóng kín sạch sẽ",
    image: "images/mut-dua-la-dua-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng màu lá dứa sên tay gói dùng thử 200g",
    isSplitImage: false,
    badge: "Gói dùng thử 200g"
  },
  {
    id: "la-dua-500g",
    name: "Mứt Dừa Sợi Mỏng Màu Lá Dứa Sên Tay – Gói 500g",
    category: "la-dua",
    categoryLabel: "Hương lá dứa tươi",
    weightText: "Gói 500g",
    description: "Mứt dừa sợi mỏng thấm đẫm hương lá dứa tươi vườn nhà Châu Bình – Giồng Trôm, ngọt thanh vừa miệng không gắt cổ. Gói 500g được các gia đình ưa chuộng.",
    storageTip: "Tránh ánh nắng trực tiếp để giữ màu xanh lá dứa tự nhiên; ngon hơn khi dùng kèm trà nóng.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 72000,
    unit: "Gói 500g tiêu chuẩn gia đình",
    image: "images/mut-dua-la-dua-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng màu lá dứa sên tay gói 500g",
    isSplitImage: false,
    badge: "Gói 500g"
  },
  {
    id: "la-dua-1kg",
    name: "Mứt Dừa Sợi Mỏng Màu Lá Dứa Sên Tay – Gói 1kg",
    category: "la-dua",
    categoryLabel: "Hương lá dứa tươi",
    weightText: "Gói 1kg",
    description: "Mẻ mứt dừa sợi mỏng lá dứa sên tay không phẩm màu hóa học, sắc xanh mộc mạc bắt mắt. Gói 1kg kinh tế để bày đĩa tiếp khách hoặc làm quà quê.",
    storageTip: "Tránh ánh nắng trực tiếp để giữ màu xanh lá dứa tự nhiên; ngon hơn khi dùng kèm trà nóng.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 122000,
    unit: "Gói 1kg tiết kiệm",
    image: "images/mut-dua-la-dua-that.jpg",
    imageAlt: "Mứt dừa sợi mỏng màu lá dứa sên tay gói 1kg",
    isSplitImage: false,
    badge: "Gói 1kg tiết kiệm"
  },

  // ==================== 3. DÒNG SỢI MỎNG MIX 2 MÀU SÊN TAY ====================
  {
    id: "mix-200g",
    name: "Mứt Dừa Sợi Mỏng Mix 2 Màu Sên Tay (Trắng & Lá Dứa) – Gói Dùng Thử 200g",
    category: "mix-2-mau",
    categoryLabel: "Mix 2 vị trắng & lá dứa",
    weightText: "Gói dùng thử 200g",
    description: "Kết hợp cả hai vị mứt dừa trắng truyền thống béo bùi và hương lá dứa thơm mát trong một gói nhỏ 200g, giúp bạn nếm thử trọn vẹn 2 hương vị cùng lúc.",
    storageTip: "Bảo quản nơi khô thoáng 15–20 ngày, đóng kín túi sau mỗi lần dùng để sợi mứt luôn ráo đường.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 35000,
    unit: "Gói 200g mix 2 màu",
    image: "images/mut-dua-mix-that.jpg",
    splitImages: [
      "images/mut-dua-trang-that.jpg",
      "images/mut-dua-la-dua-that.jpg"
    ],
    imageAlt: "Mứt dừa sợi mỏng mix 2 màu trắng và lá dứa gói dùng thử 200g",
    isSplitImage: true,
    badge: "Gói dùng thử 200g"
  },
  {
    id: "mix-500g",
    name: "Mứt Dừa Sợi Mỏng Mix 2 Màu Sên Tay (Trắng & Lá Dứa) – Gói 500g",
    category: "mix-2-mau",
    categoryLabel: "Mix 2 vị trắng & lá dứa",
    weightText: "Gói 500g",
    description: "Hòa quyện đồng đều hai sắc trắng tinh khôi và xanh lá dứa dịu mắt trong gói 500g vừa vặn, bày lên khay trà gia đình vừa đẹp mắt vừa đủ vị.",
    storageTip: "Bảo quản nơi khô thoáng 15–20 ngày, đóng kín túi sau mỗi lần dùng để sợi mứt luôn ráo đường.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 72000,
    unit: "Gói 500g mix 2 màu",
    image: "images/mut-dua-mix-that.jpg",
    splitImages: [
      "images/mut-dua-trang-that.jpg",
      "images/mut-dua-la-dua-that.jpg"
    ],
    imageAlt: "Mứt dừa sợi mỏng mix 2 màu trắng và lá dứa gói 500g",
    isSplitImage: true,
    badge: "Gói 500g"
  },
  {
    id: "mix-1kg",
    name: "Mứt Dừa Sợi Mỏng Mix 2 Màu Sên Tay (Trắng & Lá Dứa) – Gói 1kg",
    category: "mix-2-mau",
    categoryLabel: "Mix 2 vị trắng & lá dứa",
    weightText: "Gói 1kg",
    description: "Gói lớn 1kg kết hợp trọn vẹn mứt dừa trắng nguyên bản và mứt lá dứa sên tay thơm lừng, lựa chọn tiết kiệm nhất để đãi khách hoặc biếu tặng người thân.",
    storageTip: "Bảo quản nơi khô thoáng 15–20 ngày, đóng kín túi sau mỗi lần dùng để sợi mứt luôn ráo đường.",
    origin: "Ấp Bình An, Xã Châu Bình, Giồng Trôm, Bến Tre",
    price: 122000,
    unit: "Gói 1kg mix 2 màu tiết kiệm",
    image: "images/mut-dua-mix-that.jpg",
    splitImages: [
      "images/mut-dua-trang-that.jpg",
      "images/mut-dua-la-dua-that.jpg"
    ],
    imageAlt: "Mứt dừa sợi mỏng mix 2 màu trắng và lá dứa gói 1kg",
    isSplitImage: true,
    badge: "Gói 1kg tiết kiệm"
  }
];

/**
 * Render songs
 * Scroll top
 * Play,pause,seek
 * CD rotate
 * Next/prev
 * Random
 * Next/Repeat when ended
 * Active song
 * Scroll active song into view
 * Play song when click
 */

// const PLAYER_STOREAGE_KEY = "F8_PLAYER";
const $ = document.querySelector.bind(document);
const $$ = document.querySelector.bind(document);
const heading = $("header h2");
const cdThumb = $(".cd-thumb");
const audio = $("#audio");
const playList = $(".playlist");
const cd = $(".cd");
const playBtn = $(".btn.btn-play");
const player = $(".player");
const progress = $(".progress");
const nextBtn = $(".btn-next");
const prevBtn = $(".btn-prev");
const randomBtn = $(".btn-random");
const btnRepeat = $(".btn-repeat");
const platlist = $(".playlist");

const app = {
  currentIndex: 0,
  isPLaying: false,
  isRanDom: false,
  isRepeat: false,
  // config: JSON.parse(localStorage.getItem(PLAYER_STOREAGE_KEY)) || {},
  songs: [
    {
      name: "Making my way",
      singer: "Sơn tùng M-TP",
      path: "./music/Making-my-way.mp3",
      image: "./img/making-my-way.jpg",
    },
    {
      name: "Em của ngày hôm qua",
      singer: "Sơn tùng M-TP",
      path: "./music/em-cua-ngay-hom-qua.mp3",
      image: "./img/em-cua-ngay-hom-qua.jpg",
    },
    {
      name: "Nắng ấm xa dần",
      singer: "Sơn tùng M-TP",
      path: "./music/nang-am-xa-dan.mp3",
      image: "./img/nang-am-xa-dan.jpg",
    },
    {
      name: "Exit sign",
      singer: "HIEUTHUHAI",
      path: "./music/exit-sign.mp3",
      image: "./img/exit-sign.jpg",
    },
    {
      name: "Ngủ một mình",
      singer: "HIEUTHUHAI",
      path: "./music/ngu-mot-minh.mp3",
      image: "./img/ngu-mot-minh.jpg",
    },
  ],
  // setconfig: function (key, value) {
  //   this.config[key] = value;
  //   localStorage.setItem(PLAYER_STOREAGE_KEY, JSON.stringify(this.config));
  // },
  render: function () {
    const html = this.songs.map((song, index) => {
      return `<div class="song ${
        index === this.currentIndex ? "active" : ""
      }" data-index=${index}>
            <div
                class="thumb"
                style="background-image: url('${song.image}')"
            ></div>
            <div class="body">
                <h3 class="tittle">${song.name}</h3>
                <p class="author">${song.singer}</p>
            </div>
            <div class="option">
                <i class="ti-more-alt"></i>
            </div>
        </div>`;
    });
    platlist.innerHTML = html.join("");
  },
  definedProperties: function () {
    Object.defineProperty(this, "currentSong", {
      get: function () {
        return this.songs[this.currentIndex];
      },
    });
  },
  handleEvent: function () {
    const _this = this;
    const cdWidth = cd.offsetWidth;

    //Xử lý CD quay và dừng
    const cdThumbAnimate = cdThumb.animate(
      [
        {
          transform: "rotate(360deg)",
        },
      ],
      {
        duration: 10000,
        iterations: Infinity,
      }
    );
    cdThumbAnimate.pause();
    //Xử lý phóng to thu nhỏ CD
    document.onscroll = function () {
      const scrollTop = window.screenY || document.documentElement.scrollTop;
      const newcdWidth = cdWidth - scrollTop;
      cd.style.width = newcdWidth > 0 ? newcdWidth + "px" : 0;
      cd.style.opacity = newcdWidth / cdWidth;
    };
    //xử lý khi click play
    playBtn.onclick = function () {
      if (_this.isPLaying) {
        audio.pause();
      } else {
        audio.play();
      }
    };
    //khi song bị pause
    audio.onplay = function () {
      _this.isPLaying = true;
      player.classList.add("playing");
      cdThumbAnimate.play();
    };
    audio.onpause = function () {
      _this.isPLaying = false;
      player.classList.remove("playing");
      cdThumbAnimate.pause();
    };
    //Khi tiến độ bài hát thay đổi
    audio.onloadedmetadata = function () {
      progress.value = 0;
    };
    audio.ontimeupdate = function () {
      const progressPercent = Math.floor(
        (audio.currentTime / audio.duration) * 100
      );
      progress.value = progressPercent;
    };
    //Xử lý khi tua song
    progress.oninput = function (e) {
      const seekTime = (audio.duration / 100) * e.target.value;
      audio.currentTime = seekTime;
    };

    //Xử lý next bài hát
    nextBtn.onclick = function () {
      if (_this.isRanDom) {
        _this.randomSong();
      } else {
        _this.nextSong();
      }
      audio.play();
      _this.render();
      setTimeout(() => {
        _this.scrollToAcTiveSong(); // chờ UI cập nhật xong rồi scroll
      }, 200);
    };
    prevBtn.onclick = function () {
      if (_this.isRanDom) {
        _this.randomSong();
      } else {
        _this.prevSong();
      }
      audio.play();
      _this.render();
      _this.scrollToAcTiveSong();
    };
    //Xử lý bật tắt random
    randomBtn.onclick = function () {
      _this.isRanDom = !_this.isRanDom;
      // _this.setconfig("isRanDom", _this.isRanDom);
      randomBtn.classList.toggle("active", _this.isRanDom);
    };
    audio.onended = function () {
      if (_this.isRepeat) {
        audio.play();
      } else {
        nextBtn.click();
      }
    };
    //Xử lý lặp lại 1 song
    btnRepeat.onclick = function () {
      _this.isRepeat = !_this.isRepeat;
      // _this.setconfig("isRepeat", _this.isRepeat);
      btnRepeat.classList.toggle("active", _this.isRepeat);
    };
    // Lắng nghe hành vi click vào playlist
    platlist.onclick = function (e) {
      const songNode = e.target.closest(".song:not(.active)");
      //Xử lý khi click vào song
      if (songNode || e.target.closest(".option")) {
        if (songNode) {
          _this.currentIndex = Number(songNode.dataset.index);
          _this.loadCurrentSong();
          _this.render();
          audio.play();
        }
        //Xử lý khi click vào option
        if (e.target.closest(".option")) {
        }
      }
    };
  },
  loadCurrentSong: function () {
    heading.textContent = this.currentSong.name;
    cdThumb.style.backgroundImage = `url('${this.currentSong.image}')`;
    audio.src = this.currentSong.path;
  },

  nextSong: function () {
    this.currentIndex++;
    if (this.currentIndex >= this.songs.length) {
      this.currentIndex = 0;
    }
    this.loadCurrentSong();
  },
  prevSong: function () {
    this.currentIndex--;
    if (this.currentIndex < 0) {
      this.currentIndex = this.songs.length - 1;
    }
    this.loadCurrentSong();
  },
  randomSong: function () {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * this.songs.length);
    } while (this.currentIndex === newIndex);
    this.currentIndex = newIndex;
    this.loadCurrentSong();
  },
  scrollToAcTiveSong: function () {
    setTimeout(() => {
      const activeSong = document.querySelector(".song.active");
      if (!activeSong) return;
      activeSong.scrollIntoView({
        behavior: "smooth",
        block: this.currentIndex === 0 ? "center" : "nearest",
      });
    }, 300);
  },

  start: function () {
    //Gán cấu hình từ config vào ứng dụng
    // this.loadConfig();
    //Định nghĩa các thuộc tính cho object
    this.definedProperties();
    //Lắng nghe/xử lý các sự kiện
    this.handleEvent();
    //Tải thông tin bài hát đầu tiên vào UI khi chạy ứng dụng
    this.loadCurrentSong();
    //Render Playlist
    progress.value = 0;
    this.render();
    //Hiển thị trạng thái ban đầu của button repeat và random
    // randomBtn.classList.toggle("active", _this.isRanDom);
    // btnRepeat.classList.toggle("active", _this.isRepeat);
  },
};
app.start();

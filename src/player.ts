import type { MusicIdList } from "playerInterface";
import {
  getSongPlayUrl,
  getSongPlayDetail,
  getPlayids,
  getPersonalized,
} from "./https";
// type SongConfig = {
//   url?: string;
//   ids: string;
// };

type RenderCallbackType =
  | ((c: { isPlaying: boolean; musicIdList: MusicIdList[]; volume: number }) => void)
  | null;

class Player {
  musicIdList: MusicIdList[] = [];
  audioInstance: HTMLAudioElement | null = null;
  playIndex: number = 0;
  isPlaying = false;
  isSwitchSong: number | null = null;
  retryCount = 0;

  personalizedIds: string[] = [];
  /**
   * 音量
   */
  volume = 0.5;
  /**
   * 音质
   */
  level = "higher";

  renderCallback:
    | ((c: { isPlaying: boolean; musicIdList: MusicIdList[]; volume: number }) => void)
    | null = null;

  render: (() => void) | null = null;

  getControlConfig = () => {
    return {
      isPlaying: this.isPlaying,
      musicIdList: this.musicIdList,
      volume: this.volume,
      songid: this.musicIdList[this.playIndex]?.id || ''
    };
  };

  constructor() {
    this.createAudio();
  }

  getPersonalizedIds = () => {
    return getPersonalized().then((res) => {
      console.log("edededee", res);
      this.personalizedIds = res?.result || [];

      if (res?.result?.[0].id) {
        return this.getSongDetailList(res?.result?.[0].id);
      }
      return Promise.reject();
    });
  };

  getSongDetailList = (id: string) => {
    return getPlayids({ id }).then((res1) => {
      console.log("2222222222", res1?.playlist?.trackIds);
      const ids = res1?.playlist?.trackIds
        .map((ele: { id: string }) => ele.id)
        .join(",");
      console.log("ids", ids);
      if (ids) {
        return getSongPlayDetail({ ids }).then((res2) => {
          console.log("详情列表", res2);
          const musicIdList = res2?.songs || [];
          this.setmusicIdList(musicIdList);

          this.render?.();
          //   return Promise.resolve(musicIdList);
          if (this.musicIdList[0]?.id) {
            return getSongPlayUrl({ songid: this.musicIdList[0]?.id }).then(
              (res) => {
                const currentSrc = res?.data?.[0]?.url;
                console.log("currentSrc", currentSrc);

                if (this.audioInstance) {
                  this.audioInstance.src = currentSrc;
                }

                // this.render?.()
                //   this.loadMusic(config.url);
                // this.play();
              }
            );
          }

          return Promise.reject();
        });
      }
      return Promise.reject();
    });
  };

  setmusicIdList = (musicIdList: MusicIdList[]) => {
    this.musicIdList = musicIdList;
  };

  createAudio = () => {
    if (!this.audioInstance) {
      const audio = new Audio();
      this.audioInstance = audio;
    }
  };

  //   loadMusic = (url: string) => {
  //     this.audioInstance!.src = url;
  //   };
  //   getMusicIdList = (ids: string) => {
  //     this.musicIdList = ids.split(",");
  //   };

  init = ({
    renderCallback,
    render,
  }: {
    renderCallback: RenderCallbackType;
    render: () => void;
  }) => {
    // this.getMusicIdList(config.ids);

    if (renderCallback) this.renderCallback = renderCallback;
    if (render) this.render = render;

    this.getPersonalizedIds().then(() => {
      //   console.log("this.musicIdList===》000", this.musicIdList);
      //   if (this.musicIdList[0]?.id) {
      //     getSongPlayUrl({ songid: this.musicIdList[0]?.id }).then((res) => {
      //       const currentSrc = res?.data?.[0]?.url;
      //       console.log("currentSrc", currentSrc);
      //       if (this.audioInstance) {
      //         this.audioInstance.src = currentSrc;
      //       }
      //       //   this.loadMusic(config.url);
      //       // this.play();
      //     });
      //   }
    });

    // this.audioInstance?.addEventListener("ended", this.next);
    this.audioInstance!.onended = () => {
      console.log("播放完了", this);
      this.next();
    };
  };

  play = () => {
    console.log("wwwwwww", this.audioInstance);
    try {
      if (this.audioInstance) {
        this.audioInstance
          .play()
          .then((res) => {
            this.retryCount = 0;
            this.isPlaying = true;
            this.render?.();
            console.log("1111");
            console.log("----res", res);
          })
          .catch((err) => {
            console.log("err", err);
            this.retryCount = this.retryCount + 1;

            if (this.retryCount > 3) {
              console.log("达到最大重试次数上限, 已经自动播放下一曲");
              return this.next();
            }

            this.changeSong();
          });
      }
    } catch (error) {
      console.log("error", error);
      //   this.retryCount = this.retryCount + 1;

      //   if (this.retryCount > 3) {
      //     return console.log('达到最大重试次数上限')
      //   }

      //   this.changeSong()
    }
  };

  pause = () => {
    try {
      console.log("this.audioInstance", this.audioInstance);
      if (this.audioInstance) {
        this.audioInstance.pause();
        console.log("暂停", this.audioInstance.paused);
        this.isPlaying = false;
        this.render?.();
      }
    } catch (error) {
      console.log("暂停失败", error);
    }
  };

  changeSong = () => {
    const playId = this.musicIdList[this.playIndex]?.id;

    console.log(
      "playId",
      this.playIndex,
      this.musicIdList[this.playIndex],
      playId,
      this.musicIdList
    );

    if (playId) {
      this.pause();
      this.audioInstance!.src = "";

      if (this.isSwitchSong) {
        clearTimeout(this.isSwitchSong);
      }
      this.isSwitchSong = setTimeout(() => {
        getSongPlayUrl({ songid: playId }).then((res) => {
          const currentSrc = res?.data?.[0]?.url;

          if (this.audioInstance && currentSrc) {
            // this.pause();
            // this.audioInstance.src = "";
            this.audioInstance.src = currentSrc;
            this.audioInstance.load();

            const onLoad = () => {
              this.audioInstance!.onloadeddata = null;
              this.play();
            };
            this.audioInstance.onloadeddata = onLoad;
          }
        });
      }, 500);
    } else {
      console.error("id在播放列表不存在");
      this.next();
    }
  };

  prev = () => {
    if (this.playIndex - 1 === 0) {
      this.playIndex = 0;
    } else {
      this.playIndex = this.playIndex - 1;
    }

    this.changeSong();
  };
  next = () => {
    // this.audioInstance
    if (this.playIndex + 1 > this.musicIdList.length - 1) {
      this.playIndex = 0;
    } else {
      this.playIndex = this.playIndex + 1;
    }

    this.changeSong();
  };

  //   id 歌单ID
  setPlatList = (id: string) => {
    this.getSongDetailList(id);
  };

  set = (songid: number) => {
    console.log("songid", songid);
    const playIndex = this.musicIdList.findIndex((ele) => ele?.id === songid);

    console.log("playIndex", playIndex);
    if (playIndex !== -1) {
      this.playIndex = playIndex;
      this.changeSong();
    }
  };
}

export const player = new Player();

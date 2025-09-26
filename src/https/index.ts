import { request } from "../api";

/**
 * 必选参数 : id : 音乐 id level: 播放音质等级, 分为 standard => 标准,higher => 较高,
 * exhigh=>极高, lossless=>无损, hires=>Hi-Res, jyeffect => 高清环绕声, 
 * sky => 沉浸环绕声, jymaster => 超清母带
 * 使用v1接口，支持音质选择
 */
export const getSongPlayUrl = ({
  songid,
  level = "higher",
}: {
  songid: number;
  level?: string;
}) => {
  return (
    request
      // .get(`song/url/v1?id=${songid}`)
      .post("song/url/v1", {
        id: songid,
        level,
      })
      .then((res3) => {
        console.log("歌曲播放地址", res3);
        return res3
      })
  );
};

/**
 * 获取歌曲详情，可以传多个ID
 */
export const getSongPlayDetail = ({
ids
}: {
ids: string
}) => {
  return (
    request
      .post("song/detail", {
        ids
      })
      .then((res) => {
        console.log("歌曲详情", res);
        return res
      })
  );
};
/**
 * 获取歌曲id列表
 */
export const getPlayids = ({
id
}: {
id: string
}) => {
  return (
    request
      .post("playlist/detail", {
        id
      })
      .then((res) => {
        console.log("ID列表", res);
        return res
      })
  );
};
/**
 * 获取歌曲id列表
 */
export const getPersonalized = () => {
  return (
    request
      .post("personalized",)
      .then((res) => {
        console.log("推荐歌单", res);
        return res
      })
  );
};

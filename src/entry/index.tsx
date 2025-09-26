import React, { useCallback, useEffect, useState } from "react";
import { Button, Space } from "antd";
import { player } from "../player";

import Icon, {
  PlayCircleFilled,
  PauseCircleFilled,
  CaretLeftFilled,
  CaretRightFilled,
} from "@ant-design/icons";

import "./index.less";
// import styles from "./index.less";

const Entry = () => {
  const [trigger, setTrigger] = useState(false);

  const renderCallback: typeof player.renderCallback = useCallback((c) => {
    setTrigger((trigger) => !trigger);
  }, []);

  const render = useCallback(() => {
    setTrigger((trigger) => !trigger);
  }, []);

  useEffect(() => {
    player.init({ renderCallback, render });
  }, []);

  const { musicIdList, volume, isPlaying, songid } = player.getControlConfig();

  console.log(
    "musicIdList, volume, isPlaying ",
    musicIdList,
    volume,
    isPlaying
  );
  return (
    <div>
      <div className={"pageContent"}>
        <div className="pageContentLeft"></div>
        <div className="pageContentRight">
          {musicIdList?.map((ele) => {
            return (
              <div className="songItem" key={ele.id}>
                <div className="content">
                  <div className="linePicture">
                    <img src={ele?.al?.picUrl} alt={ele.name} />
                  </div>
                  <div>{ele?.name}</div>
                </div>

                {(songid === ele?.id) && isPlaying ? (
                  <PauseCircleFilled
                    onClick={player.pause}
                  />
                ) : (
                  <PlayCircleFilled onClick={() => player.set(ele.id)} />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className={"controller"}>
        <Space>
          <CaretLeftFilled style={{ fontSize: "34px" }} onClick={player.prev} />

          {isPlaying ? (
            <PauseCircleFilled
              style={{ fontSize: "34px" }}
              onClick={player.pause}
            />
          ) : (
            <PlayCircleFilled
              style={{ fontSize: "34px" }}
              onClick={player.play}
            />
          )}

          <CaretRightFilled
            style={{ fontSize: "34px" }}
            onClick={player.next}
          />
        </Space>
      </div>
    </div>
  );
};

export default Entry;

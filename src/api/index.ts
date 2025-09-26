class Request {
  baseUrl: string;
  constructor() {
    this.baseUrl = "https://siberiabear.top/";
  }
  request = ({
    url,
    method,
    data,
    headers,
  }: {
    url: string;
    method: string;
    data?: string;
    headers?: RequestInit["headers"];
  }) => {
    return fetch(this.baseUrl + url, {
      method: method,
      headers,
      body: data,
    })
      .then((response) => {
        console.log("response", response);
        return response.json();
      })
      .catch((err) => {
        console.log("err", err);
      });
  };

  get = (url: string) => {
    return this.request({
      url,
      method: 'GET'
    });
  };
  post = (url: string, data?: unknown) => {
    return this.request({
      data: JSON.stringify(data),
      url: url + `?timestamp=${+new Date()}`,
      method: "POST",
      headers:{
        "Content-Type": "application/json",
      }
    });
  };
}

export const request = new Request();

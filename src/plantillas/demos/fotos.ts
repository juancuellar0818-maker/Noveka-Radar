/**
 * Fotos públicas de cada negocio, tomadas de su ficha de Google Maps (dic 2026).
 * Se enlazan desde el CDN de Google (no se copian al repo). Reemplazar por fotos propias del cliente si cierra el trato.
 */
export interface DemoPhoto { src: string; alt: string }

const G = "https://lh3.googleusercontent.com/";

export const FOTOS: Record<string, DemoPhoto[]> = {
  "sharpey": [
    { src: G + "gps-cs-s/ANWiy9SFScuDnd8JKTEzboxlXojDAX8QvaltHHgDoZoazaxxshp4378HbY4C3Q4HWFLMtKUTYHy_Uwz2eZAr5gJLl3wdjl7k8BVv1gHrkjg0DzI2DochKdxeaaPE-_b0Nq0Va4bu2kgmoA", alt: "Fachada de Sharpey Clínica Veterinaria" },
    { src: G + "gps-cs-s/ANWiy9TO3r3hNJQIFWanE4gze-3iRfBbftA7aByGHkhDMeYO2o9WJNtWvWiABTqd-b4Z_rDkYIoutNSlkUV1nrOW9gzXpFgSc15MIta2BUOvR_FgHVFKHjsUTThwCmlRRkyqxopXgJW3RA", alt: "Interior de la clínica Sharpey" },
    { src: G + "grass-cs/AABkmLcVA5Uv2L9byYnSCEaYO20uVQN1s2FLLkOpHU0dnCJqDopTxJnXZEpKUBNXlOqbXROQw39LNf19g1og6RH8l1-P_98hDrtzpTfQTthSv5X-2Gl-_xwDt66QutybseZAKbyyH_xyuQ", alt: "Paciente de Sharpey con collar isabelino" },
    { src: G + "gps-cs-s/ANWiy9TzexR_lpYYET2qxD_Z1jIRQR-UYhcdr_jq2LlfauoCoxGLM4oYggAe7WQT3G1nRJBaHci-9kHz0cL_pZDnf2v2eAKO3eRE2EDVI7Jo-lKyptxikr9EmN33QW9juS4-rrg9jqSWiA", alt: "Consulta en Sharpey" },
    { src: G + "gps-cs-s/ANWiy9T5ul2VBDLzrSFqLBUB5xuG0BxVHWThNhIgFPc6siLFOpqvn505OMR1GsUh77DPEB8o5KLkUgIKVvP39C_UfFRJtCp7wnAigA2C3SBl-F_4akmpCtfeB7EU1Out3dMm4LO7pBJmtg", alt: "Gato atendido en Sharpey" },
  ],
  "ferreteria-el-campin": [
    { src: G + "gps-cs-s/ANWiy9Ru0yz_uXiZmEYSmtdc3-XOYXXt0eciON_RckhlrNuQW1rINUK2czr6ZB-xaXyzDhe5LpB8iRU3BZWEbcQWW1FmzeCAM-ItvpOE4usfYxRhxzacVn3MMC0fl6Z5z6rWLQ8xSPnV-hX8NQnp", alt: "Fachada de Ferretería El Campín" },
    { src: G + "gps-cs-s/ANWiy9QJh3kFaMLP--Nv-bby50lFF0NPIrbrBKDL9bVeRztMbXG7wYnJFWD_URkOgigthU4jVwe-F0qDjVB-r3eNSv9uln3vC7UMjOQCLb9KRsTiG5_GhTgFKaGpE6mlGvReedrpJCM", alt: "Vitrina de herramientas de El Campín" },
    { src: G + "gps-cs-s/ANWiy9RJdccpYHQ89-OP7HBQMvPt4weJ-vTXpu3nNdREntQZuZXkXg_mSKf2-mpgF5ahdDkulcmoD8X_FSmDc7QoYQLytCakQtN2PIGwmzPaYR2hCQB0EpV0wTbevO5mA6ksjaTQ3dOFiQ", alt: "Vitrina de El Campín" },
    { src: G + "gps-cs-s/ANWiy9QMWaLG3VuF9v8T2U1iF8gEB8sdweR9V1Te9HAUGi4475oEGDxxkC00p53HVQ-2FsEOo4UUhIjmWNJsHFS_5ije0jJ8jNw3HW5vlQ9RobT2C6qUDZ6GFrVI_Y0rIjDFxJtmHTxfx4q8pgfY", alt: "Vitrina de El Campín" },
    { src: G + "gps-cs-s/ANWiy9QDXF-v5_kmEKOAZ-UI6Ys32KCBPk-9So887PI7IqXX4oxglMPtsJdllA2ahkTLkicThJ1mCUK7464nOf331G3Ppb9ZGrq27OXRv04uotGjiv4zwxmNibaDgeYF98d2g6G8G_luR768ett0", alt: "Letrero de Ferretería El Campín" },
  ],
  "mundo-mascotas-la-rivera": [
    { src: G + "grass-cs/AABkmLcGn3eFmZm63QBiiNlRX29TNho5w5XcNWT4IwMQxme5N_EaigT4e8-u7H5pqfe8b1LzV0ggJ4nIJpkM2FrJOHWlOWRqJU_3SVWVI9ghF725Z0sK-DvyA4k7HCfzm5mBzgNxHVU67IQmtd8", alt: "Tienda de Mundo Mascotas La Rivera" },
    { src: G + "gps-cs-s/ANWiy9RGKV44AIwElf06CbLL89-BbGu3vS5jUv5QRSwLF3pRPj2q5EQVVMnojUEpabCSGO0Ylvs_dYFKBzXI8tpWqeJGViJI076K5HdvNwGZyC8SkMFbaGsCJhOtOJ6ZIiJD6PrWIwuyLrDS9KzP", alt: "Entrada de Mundo Mascotas La Rivera" },
    { src: G + "gps-cs-s/ANWiy9SNIn2rfI0iczHGg4SpP75vdQKbCkWMq_83CPr7XDfrolDarKyKHf9fbrtQdTLn7Xj0g5j4NPhAcWrtwiPcSZvsENaEsu7IOW0Tg397x1pldtWuyk2MTWB4AGJRwypBKukhcNx0-i4q6XmU", alt: "Perro en Mundo Mascotas" },
    { src: G + "gps-cs-s/ANWiy9TpX_ESZh-a82OJ9t5orOkDqONdVV2p08WxJiIeRJV4xubpWE3t8Mnj4M5diSFKcZv2jLmfAZXUtvBGRAeQ6FmwKVKpqcfRjlHbtcav-0Kx2ZGVhrnKKGJ_cONjaksG0d62uplW", alt: "Gato en Mundo Mascotas" },
    { src: G + "gps-cs-s/ANWiy9T9rYo3Btm5iwJvrabvA1hL66xu3gDDwK1VBsbMwulRXcQdG-QUdGCvch02UF8yhLKESSFRkGfxEq-bf063DCuB8FcC3cWuHVEki_YXyVqKfX-5F4FqzoTu2Z_XCs49HE4xPcQVr1ROpm4T", alt: "Perro en Mundo Mascotas" },
  ],
  "zoomarpets": [
    { src: G + "grass-cs/AABkmLffObhDa-qZGtVUjBjkMKvv1R89HBgvyVbl9112VoKtQCTg_wVcZJz7xNKB5BsBruDrxv1HGirxV7SRGvKRlN8amBhaGsG623nzmCOYt5khSPW1tzo2KXxzxsnXCbhO4CHQE_7TQg", alt: "Fachada de Zoomarpets" },
    { src: G + "gps-cs-s/ANWiy9SJhZI5epqKkp8Wh1RRYP1vqd6v7GMwUckbEU_dYY_gmIIay_UhgziVnT2gNm74VoIj2bT0bcWV0Cd9lXJ-ZGCFKxJaYKzgJTOu1GGxpRXH8hPOD5yA8BgK-koOp0rgvm1-FQ8kbHLKuDXb", alt: "Góndolas de Zoomarpets" },
    { src: G + "gps-cs-s/ANWiy9SFVuXw3x3Wk0EPxOdiIwSPfALBWpq4jIm9DO0FYdv64fibZ1K194I7D5L1-6T-Ng8XxCoN3yAOLPW1A9l8LtHmhLU-wpu8nNZFrAWE_x3yJyL8VXzNRUL1XCnqARIxl55JuWYYIOcwlPaI", alt: "Gato en Zoomarpets" },
    { src: G + "gps-cs-s/ANWiy9TCyuKNVV2YX6uTo9KhA471916e2a1MwSDE6lVWMSRIdY4X8pKhCc0Eei9tkAbcpkz-SDhhQlZ2o8HahM9qSrY7qbIOKvCskdjhOTUB7Y9lirtOeLw_VyOP2Grs1nwUajzTHJct", alt: "Accesorios en Zoomarpets" },
    { src: G + "gps-cs-s/ANWiy9SzuOiaN8b0WxnPpKplODsXz_bZYvUyIf-zyz-rVKS5fb2WYj7JsoNkwTqzCcLolFZ1R2V4KQ8u9fXlqkjPpapvWgW7q9HEhTUo3o8fQPXRzE5kOAQEHV2hkpn_Txx1gOTfODT1", alt: "Hámster en Zoomarpets" },
  ],
  "don-can": [
    { src: G + "grass-cs/AABkmLffzllD4s2XGSMFelVr_u99L0sf8NY7KHT35vSb1PSKj2ESbgTTC9VBv-mPB309Z15ma2qC0phqUAt9xr8aTUXorj5rc85lOXxum248HqfjWCJ4KGW1CDlpRGuPRNyXtI3q5duq", alt: "Fachada de la tienda veterinaria Don Can" },
    { src: G + "gps-cs-s/ANWiy9QrXxLvFkPsP_8WWshh9BXo0UPNbxarbjrTH6LoAtFremXNsdVmcUstiBvqIPSoRfb6x7oOF4AVBiMWOThkZxZF4aU1s2_2rgTzumGEgj6E2N5qE3xP3miB0CSk3vkmIGFlGijI", alt: "Interior de Don Can" },
    { src: G + "gps-cs-s/ANWiy9TrAId2aHl-R7S0rzCFaOYSPbQBMF2-10xtpQGE02QA0ZS30srAEDs7WGfLleiXE-5hhUCq10uGLXXW9KkSF8WKZlKxcBB3YD4jzrSe8GRxJma1ZqQXMyg_z_Wqe4uIjInWlmQvMQ", alt: "Productos de Don Can" },
    { src: G + "gps-cs-s/ANWiy9TneDzgp4a8QrID2pc10RI0PtYYqYa6mhyqYGh2im_P0LFb6vCAe_evZKhOD4ovHmv4F3clnFXGK7qqnwKccCvpTk-zxT5aGy2jnrxUsbyer_-46H6XSqmrWRNmSUf5evGvRNGvO_jLoYnW", alt: "Estantería de Don Can" },
    { src: G + "gps-cs-s/ANWiy9QqugaCaiyiSHkeT7DclKOTImAchyJkuDvDLD1bB35323M4yfOZ1lCMOncfvj2lIjGsiYgbBcLNGdNT0Y124aiNocd-lRaJKzWtSaj2QUA5J4ZC9XBCb0egfIrPJRBntKYHL4nUmQ", alt: "Acuario de Don Can" },
  ],
  "cellzone-store": [
    { src: G + "grass-cs/AABkmLe0Qa_j7ykW90HZ-iqYIfvUU-s0nkzx3XFngOvUKbPSUXpPgpAFqmtggrGn97UpG3TBXyhwY4ETQmaLDo1VYnVe8_ZFcilVxqDPFJVk_v0jfv6pJXFsBdJulMlWFzmsA-i3ToqE0Q", alt: "Fachada de Cellzone Store" },
    { src: G + "gps-cs-s/ANWiy9SRvd344F2zZMqONNdXj9bolOaZCzDlyZCq03UrAx9u07x6BZGzhDfT6yWEdqOsAjJyMVhnCz5IkskZiRklvIdudsUk7py4qMeGRnn6U0raAstFpt3LlAi4H2h8FYgvvEAhkzDvQA", alt: "Interior de Cellzone Store" },
    { src: G + "gps-cs-s/ANWiy9SAsOzuFTtOf-rzCYok-isporsbVRAmKW2O6lG2SXCekgPaNjl1NiHpYu5Cf01wnGeq6jZaOnQruOoY7g5VK7tX00PljP_imFufEvJuRN7vpsrkbWvAGgskYE987MIk93_VKL6c", alt: "Pasillo de Cellzone Store" },
    { src: G + "gps-cs-s/ANWiy9QnYFDCxGwCcSfseBhj3zfhFvQeaMU_BxGh6QDEcde8uEUquVWLoRXF-8A3XTT5nNjqGOnmYQ3IeNrggunsIjJVwds2VZWoar_pebUIXzw4BDXrdQGgD3ZnzB4lZ18WwaK4QMVQ2A", alt: "Vitrina de Cellzone Store" },
    { src: G + "gps-cs-s/ANWiy9Qf18W8qMO0kesm78YrfOmx2FTMPnFOFYLFogLV_fxOMfvJFjQxf_xMTykQnnN2H5Mix-7mkRzTYyU7grZYBACwirf49JGOo9cFk_2z6YgMUXIo6g3Dhx3U_XxkbDCEXMiIFzMG", alt: "Vitrina de Cellzone Store" },
  ],
  "azusa-store": [
    { src: G + "gps-cs-s/ANWiy9St-BvSVmHJ9yHz6DbMBbUY9KfLzFD8Q62x9UpRK4KRTOxiLrivV8BsN0HyVC2uCzQ59w7-nLf0i4dd470DS0xrpTiGHucTsH7v1-LvPHT0eW9ugbXqicNrx5GaleNRyopYhpkN", alt: "Muro de zapatillas de Azusa Store" },
    { src: G + "gps-cs-s/ANWiy9TeqFJ9WDiPUiltFFHSnOj6S4gpr2Mz1X1_72S9gqpXD2T2MzyONDdyjsQHEJ46x-dRWeTwDJSx-j9J_27xcu50W4biwAPcrixxazI3_1q_Vk1QpNmkLoHU44U1-0LnIy2rVjNQ", alt: "Zapatillas de Azusa Store" },
    { src: G + "gps-cs-s/ANWiy9S099ZFWuPpCW4Zq_jcGSfDG9414RPzH94gsl3Fz47xxw3unz_knrENWhG49gpWKe_YXnxTJu5Sr1BuuupGBIPKX_UZ7qAs9S-G76geNLOVN_QqARZGlw5TwUi-QmoRrRtAGCk", alt: "Zapatillas de Azusa Store" },
    { src: G + "gps-cs-s/ANWiy9RCJD1a1M6ExyBgcd3JRjzDQNDqRZ7Jt6ZaqEbrdcyaIrdQv6U5S5byvqWw1cXjVDH319ClR-aUQUlsIPwBrj7TUcDYneB1JL-J-SHXFsgYakk3et6ofsd_orOCqyx-7lltFGQl", alt: "Zapatillas de Azusa Store" },
    { src: G + "grass-cs/AABkmLfcrBPq1CjL4OyhVKnQ3H9MovXvJdq3QihR8jyqyoVuUmS3Lqnj6Mlgu9-ch_i11DInTHaQh_H0V1mg9ia6-VfMtBcQxc4hQObX3v3cSH-ZRWr9X-0inJpBjEdqYrQALA84izSsbg", alt: "Edificio donde queda Azusa Store" },
  ],
  "casa-del-cemento": [
    { src: G + "grass-cs/AABkmLfwJI5l7ApCRx1rP4L8at069YAFnYkR8ivyZTL8ktR08Q70Fja55evJpA8-IJUSVsx14cpQcGkZW23qUVNIpZfi6IDdE-pl7X-1X6WIkz_dSNVE5CVCtVH2gqvzyg3rTl-8LfEd", alt: "Fachada de La Casa del Cemento y Ferretería" },
    { src: G + "gps-cs-s/ANWiy9RPU2AYRRq1UixeMVermMEaN6924tZoe5gvaKUWS6VRKm_k1FC74fYmBeuoV3Y9KKAMxnuPj5hN7K5iSdjRMbp3zAqOGgev_2GcQFZ_MyLv_9P5_GK_qI4qFiJqng5_bSQWGzxNcg", alt: "Interior de La Casa del Cemento" },
    { src: G + "gps-cs-s/ANWiy9SrjCUOUg7x_1pTMT4E03d-7oUyvjYgJb6GNvw1c6jzX3-k-JG5otOOfEIoWV13lQtu8oj3tPgi-TlbOYutsLs2tdxsSy5zNQX4GaXo-UtggoDjOcaPywPHJgTVkjcC7RkgYP303g", alt: "Cemento en La Casa del Cemento" },
    { src: G + "gps-cs-s/ANWiy9RlTwyT38O7kSldEoPzoS9wuYo3hZIN_MmifIAVYCWvJRYNWOf-xIs3DvmPJqPcuN8m3p7Xa1RDgfqz591gq5bPTyjTT6Vp9iI4z6grvrS9E3LYmliqEF-mZsk86YvkkuCvmJCBYQ", alt: "Ladrillo en La Casa del Cemento" },
    { src: G + "gps-cs-s/ANWiy9RYZp-tzmOxftGjoTQLXyJY_XedYM3xo-L3HQDQAxsrAuP0unAagi9nEqyRzPI4Q9fm4s8U6teVHR1fO3EOd1NC7qbI3n98uM-Bt7vMUrns_h7wzG7YSld3OxTdsAWW7OiVlUF7", alt: "Acabados en La Casa del Cemento" },
  ],
  "santhonet": [
    { src: G + "gps-cs-s/ANWiy9Su5iM_NUdCY2YhSJ04sI5H1MMhnNS9RMOmqrQ6w4HGk3YgMSBu2bSm1IH31zR4YcROlmnBjCwzfzzCUCeKpWTMt903BPr_zGmzWB237jbhAPBJg_NJPF0rMT_MLYilxzDztJWJqeth2wbV", alt: "Sala de Muebles Santhonet" },
    { src: G + "grass-cs/AABkmLfFPAwxDp8WuCX-f2i083bzXXVp9_w1JOdakVvr7yuTeCk8RX3qh-GywnpAOsMfGfV9BifSC1WRUkVyI26fS2R3zgoXF83P2jqFckS0-Sf1d6qvQCnkT3IKL5-XI6ohHbB-gVQtSiZQe-A", alt: "Fachada de Muebles Santhonet" },
    { src: G + "gps-cs-s/ANWiy9RIBQV2h86d1ewf77LpwP2JDAwMBQ4046hoUFcpgoZ2c8bR0XI4hgeBsoA9UqbhA2U9lR7-AZBZnoUGyqsIRE-gMkBYxMOA0ZMMTwEFRx6iNGZccdo3T6L9eQK3uHfa-x0NuodYLAkDIHfQ", alt: "Comedor de Muebles Santhonet" },
    { src: G + "gps-cs-s/ANWiy9TYFmAgeUlsglnax5ceJYF71fF_7ObiTKqQ7VYHXWFCVF0ty3jkOw2HMIFmCRc3QQSzH02dvDIIt9uyQ88_PL_HkPbJHoJVUb1j1YO6CtVThScB3UgXTeeka7MFunifWu1JKVPF6XLuhnoi", alt: "Sofá de Muebles Santhonet" },
    { src: G + "gps-cs-s/ANWiy9TRWzbcQ0ZTlwGPCh-rRucSA-7iCLU_KPoFfngIvfjjmgUMTtWq71cst_kMM9Y-lS9SaDBGcsRYaExzY3CAM5AI9HfcGhgK4h0_N42vWs3QVneVYJuqpHVtCXPEyzEpwc2jDVbY", alt: "Alcoba de Muebles Santhonet" },
  ],
  "centro-ferretero-cali": [
    { src: G + "grass-cs/AABkmLdTg_F7UA8KBAifM_s4P88nsrxUpUCPxlpOLpNPLh_6lWa6p4yDssI3ZK4mgqt1AOsh8UvRMhpH40suZNLAFQXRWV_1clIocmuxlXHVRO4XDPhltkZcGNx4vTyVzlI222LqwNcD", alt: "Fachada de Centro Ferretero Cali" },
    { src: G + "gps-cs-s/ANWiy9QopZaHvRbYQX09PLR5BWUV8Hgw0U8sAcObLoiBLP649qpJ33KKoLmO_ZsoByFYwP52f1hQiyfkzbhS11BNVUEdu5zPoLrSvs8JQDHeq6LWSng-CbZ12b0YenYKXgeEFu41-gTAaA", alt: "Interior de Centro Ferretero Cali" },
    { src: G + "gps-cs-s/ANWiy9RoIxpP5-vEtwbHvqtT68b8NtcZiM6GD_642IHNHC-1yeWrqMnpN85XKWaMqbqIM3HCLpsKv2oUbfU0OuT6v4142wk4rjE6OCNxYQEjrDXxy7tfYg5lqirhli660Dff9Je1tZw", alt: "Interior de Centro Ferretero Cali" },
    { src: G + "gps-cs-s/ANWiy9Ql8_7CsBhj-dP0o4TxoWo_Ze04QaAXqzZ-fgp6LGwlcM_P-KPFyFZQoJqHhjIidWpJBYcbByFnYReijmp-Hq7ueddJ1gpcoVByQFoPTkIGNdyAkSfUM2QWqkf0FvpyWKYVfd25", alt: "Pulidora Truper en Centro Ferretero" },
    { src: G + "gps-cs-s/ANWiy9R135PLyCutg3bA93QIoDfgxdvMxqm3HmYTGy9XmxlsKgGnGswQeGy8XvzHQVF8m7B7Bm0ENszWuC7WS09Psvq21dfI3kviALSdtSwLRv0_t6L4N1WpaLta-WLwHYh8xgd3ZLJC", alt: "Martillo en Centro Ferretero" },
  ],
};

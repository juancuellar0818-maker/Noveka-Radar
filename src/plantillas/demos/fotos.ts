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
  "pet-market": [
    { src: G + "gps-cs-s/ANWiy9RL9GhkNS3FvzURxw0qxiWFICoc2Hn_SxPsssV8RqWt26IJaPnIiC0pd8FK-Gv5XXS5bW5zCuHbOWsakJ312-jOUL7GN-0Xwz7LwS7_o_AKA5Hb_OL3HiBy13iNQz0Kizv_M436", alt: "Fachada de Pet Market Clínica Veterinaria" },
    { src: G + "gps-cs-s/ANWiy9S52DyflcC3E52nrG9qQ_vIw46hgamQNJumMZxbDC-JjMbthGyutXJwWzL26ftiL0t4MTVNl0jwQCEtgvpC4vHn0pI0W9KZ5JGS9vF9tBiRFyct4fKPJHiE8TKwutQEM3xbStbNcoqgMYzs", alt: "Paciente de Pet Market" },
    { src: G + "gps-cs-s/ANWiy9RW4q65lYNLIWf8SvNeXxLEOmUmdFs6iaeR_xhGQSoKiBbPEHL0v1DwiDkBvEP0W1deoCbOPRpB1LbkUkzl5vkpJVq8ZDo12H0d4ZC2YoXhnGnWwcZJw4P1cwXUzKsv_kgxTRYKNA", alt: "Perro con collar isabelino en Pet Market" },
    { src: G + "gps-cs-s/ANWiy9TSRCTPAPkbvA7OPUmynxtywIdxrG6oFg-iE4tLDY66Z139kpTlN4eKcKh1pLDsHUEy4OO-noybuRdJ1o-vSu7DTuu5ER59NdtjNudicdWO_a_FyRmOxiI82FMEdrccCKvRtiIq", alt: "Paciente en observación en Pet Market" },
    { src: G + "gps-cs-s/ANWiy9SAwH52NsKu8hGZk90rkZKHEbpsgavE5qsLDOEeC8oiSFXEA79YlBh1XDLw13tAs5xr8921j91_b3407m4I2fgzXvzuIkPCiUFuECjY119QOU6xKPqZKExfTJ8Njbo2g48l1aQ9HA", alt: "Perro en la clínica Pet Market" },
  ],
  "fauna-centro-veterinario": [
    { src: G + "gps-cs-s/ANWiy9RksuNUHjbmVHmRGxe4R1ligXywIEGFwphhQ-mH-oSbmCwvri2ndDkdUqGWwySCKlbITc-eN3_ad91BjrTSRblDsxT-VMERkoZP9qALBsa2xtVHj4eDF7CI87zAUUngrz1Z9I0qFA", alt: "Fachada de Fauna Centro Veterinario" },
    { src: G + "gps-cs-s/ANWiy9TOhLAfbrcSOS6dn7nPVMW3T7T8QPtTft_knuFZa16bGRF-Korr0y0wmLBZ5ZdUI7EXKvazePJlQdYirJuhWqa2Oa83HDd61kOeUPaFslmBhzOhT75m-xzpg7THe6jJ85_nRfw5", alt: "Recepción de Fauna Centro Veterinario" },
    { src: G + "gps-cs-s/ANWiy9S2sj7_NawOu-BVqG3LnpeBU6MlwNrDt85ybL9DmetG3dbm5IdG0lzuM6AtNvNAwLVqS8igopgwiIaZ1KHhHQ_z-IBAu6uJY5PRWBkMK5iiXBItXSnwwo4VKUjEHPJDPSBQRvAp", alt: "Perro descansando en Fauna" },
    { src: G + "gps-cs-s/ANWiy9RckLQ3YDxmhi_PKGATiDfCY2I-MszHmo90RuOGWlN1tZ2B123MSOt8MQZEjudDBFgYtjY_5LmD2r7sjvsmB5LCS6NKzcyT8ZD7gnY0JFryzdSn9qanhks0FsCPafhul4XxFn50WefdMQwy", alt: "Perro en la cama de Fauna" },
    { src: G + "gps-cs-s/ANWiy9Q-zjO84zyFBGnFvKhOIbvw1_3cLYy43w7areGRCOxgtnk56KW70qO3xlmjxZ-E5va8-ZX_vpgVmJlrosP8rMwg3OlnLLY5tHtThjqrV8iK8ykMNnxeF2CfPrL-DRmU9L1YZx8", alt: "Gato en Fauna Centro Veterinario" },
  ],
  "dent-saine": [
    { src: G + "gps-cs-s/ANWiy9RqWMULYbUtZ51OlynPcVcuGiYYvkoW4dRSmeLRyBFGNEeUsGx0aLZ7Rro2OhPdjpBkdsgpWC8kqRWxRXJPE_EkBTx_5ygMybCiouuZx0Bf7akk5HrzT04fik8zj0UKGZCLkTQpoySiyfo", alt: "Fachada de la Clínica Dent Saine" },
    { src: G + "gps-cs-s/ANWiy9TSv48Z3FHJgxXnV7yCM8fdr6tN-fDrMf7NtxCflchzbk6i-vZ9daK-9OFdnH9BYGrP_4QXgJxRCvOnLsG6EGf4kCoH-TqG4WMwaZqQrFUeOJDc3FQ45QGnEWizA9sRLXSMUhc-", alt: "Sala de espera de Dent Saine" },
    { src: G + "gps-cs-s/ANWiy9Q9WQEhMCh5XUrafdPaEAV6bc69C-OLX_hL41bmyrX6KUWwHKXXuH8ZSZRmm16p_CVQj0_kY2Kd_7Hd_TpjFeB76w1dButk1gtN1A_cKsqrVsTwZ-ufGq4UxZ7RXgFhYsxtogxgwa9y6BY7", alt: "Consultorio de Dent Saine" },
    { src: G + "gps-cs-s/ANWiy9SKmMRwxGu_yC6KO7XkL5-bxvb9NaoN6l8Hjwh-C7v8_4eenV281Hj-VIc-CZOFIUTL56It6PMH-xgsg91h0REQX4ynEAlzpg81Ps5umxmfT28LnRbjc_H4fUN8kUP6hChkGvH7fOk6XsQc", alt: "Consultorio de Dent Saine" },
    { src: G + "gps-cs-s/ANWiy9TXscMv7FB9Uh2_72wHVPthkkQE-ArHHu4W2YOZoRSL9q5syfLvmO-UJkQBgEADkz463kCye93WR6tCnip1CF-VMuaiGFEZ_SJOYZiTKiITETDI4ZyI0XBbF1bZF9jpfTzDuIwjUL_w_as", alt: "Recepción de Dent Saine" },
  ],
  "el-palacio-del-tenis": [
    { src: G + "gps-cs-s/ANWiy9QRtnfkyLklvNF7HeNZPvtx6WZTZqp7ydTTn2DwBOf0-dMdBzajedHY2eIt3cKigvez8wfuZQD07EfJXKxui_JgE0H4TCAgmvI22SD6u7buoYjFP6jaFzuvhEHtpiD-QNjnSHHf", alt: "Local de El Palacio Del Tenis" },
    { src: G + "gps-cs-s/ANWiy9Tkp6sMK8Zj3OBiimu3k1LU4LTjAc5uhAtux6UNvU2LIBzmWJGEnqfEjVGmKolUG6nzHXwUGSlaOOmcLmlZinYQ2SH21XIlAcX7g0DNZVlKJq6_iECnGbzo4uyZ7v3jb0Q60Tr1TA", alt: "Tenis de El Palacio Del Tenis" },
    { src: G + "gps-cs-s/ANWiy9TOaRYLaYYH2ChUN1WjmHDP_2TLOCyHKL3pJjNjA-1dylUMB4djRzU9sITWCcGb1U4ft74LEar5prqJ6rCbrQB9VXFtjeJqfLxe5fVY5oWnH-jBihU6UC_Al0qUcDrBLwJhK1k", alt: "Interior del local de El Palacio Del Tenis" },
    { src: G + "gps-cs-s/ANWiy9T65SdreNjNxiXDPmSxHQoIgk7I9PZS_XHkfj9WxHOhwxzafK1AD94dUORGSIr4vHK4mmNWWCZspzeXyu39pNUD42kZIhKhhrm5c5pdRIkryI4xJ46oE7_VUJP3oehYs84YZbAPzg", alt: "Edificio del centro de Medellín donde queda el local" },
    { src: G + "gps-cs-s/ANWiy9Q_TQuve21acUVM0VtAiHlv1vREjZVCEVwZyt5-oYEevCQPf7qw67_LN_nQh6yIKaq9QLW9uRVC_cZw4wDxXqdHgmypanHs8GIwcdc8cQ_wTKP3Geo55yXHB7dJaM0mj9gdXnN6", alt: "Fachada del edificio en la Avenida Carabobo" },
  ],
  "apolos-technology": [
    { src: G + "gps-cs-s/ANWiy9QUrKpu0mCFKAx0BzLBtmPJSIvGUMlD_Tc0uFsPS0Tf0mH6xZDFuLmTquCtJsqZN8OQHOVm5IITgB0D8lQQWr-9zOkpCV1xBri9juCRkAcyfnxS8u1vc55bVvuQZmtVnro_qkwDB2IO1S_2", alt: "Interior de Apolo's Technology" },
    { src: G + "gps-cs-s/ANWiy9SFpJc3A86IaxmZtrJZOQTVnfibYhhZyAxlcDbIyUc9uLGVnNo9YERNYkLn1VrZc0hQgzC8xhwql5L-CBKxq2xVyWXJFRpeRYx1d5OM137XgswUeNcdRhvfa3JGT9AqfsnHRQ", alt: "Local de Apolo's Technology" },
    { src: G + "gps-cs-s/ANWiy9TNLhy9aAwu4R8aE2iiDtaenysVZXy2qQBCHl8yb51sC-NsWUODuUkdnkXplXUe_Hceo1nUJA1FzfhfCPZaeZps0FXgF7DNtG3GwMuLgGNfPQmfYw_Oxvnf47ckF0wRX-eaY1mWq09hYWU", alt: "Celulares en vitrina" },
    { src: G + "gps-cs-s/ANWiy9RIhH3b3fFyMGvFM1q2kokB5Qvcxi1miQGcCoxkrYTWXIJ_TkcLOdypkDW5iGpjp2_iCLbSj7L5FIHQTS34Nr16epIhCs3f9x5T2dkvY37-j8VAi5b6QSnc833WAcbLVDQGJOWhdw", alt: "Celulares de Apolo's Technology" },
    { src: G + "gps-cs-s/ANWiy9TgPb182H2lZ0VZomq7Jm3n_IV_5cPVv4uSfwRnWSfQGcwDCsr7BNrfzp7ViKTx0RJ60tBUmoM2Iq7VtbOVw6nk2aeNT4-Ph5tZwMYHfE3SEPlNNbXirlBliwtf6YdxYjZreaaPkquYt7cU", alt: "Letrero de servicio técnico especializado" },
  ],
  "accion-animal": [
    { src: G + "gps-cs-s/ANWiy9T_Fpy3xh_EbIotNyvAu-d2umk04N0oxTSGEIklRidw65dtpPGHZmsJ2KbhJsX4HoylkVBEDaj--EDz7_z4x6tdVnnMqra4yNOUu6D0JClFDQZeNnkX4NWeHyBUQDIm066OzO6W", alt: "Fachada de Acción Animal" },
    { src: G + "gps-cs-s/ANWiy9Qc9impwn4RZVlJ3tAE8FLvC4xUZKv8Mt-kMPEU9TBxOoCnxV3FDKo49JXv8qlKrlZ-wVHJjzSW7ZybXqR2yUekNaF9OSHv1S4Cb1nMEy2OO5_Cnif-h7Bwt11Lq1JJyeE_b6Xn", alt: "Interior de la tienda de Acción Animal" },
    { src: G + "gps-cs-s/ANWiy9SHkH_H1IDQp7E1c2VOC35nX8AXO2L1SXWcCY8_N2mnPWOCbhfk45onD7hn2hj8zhgk0lxs8w4LAr3wP_Ni-VrheEja5jbbGKB6Pkgd3faq2KZA9VsQSgFj39MQTyGrDj5kUJW6", alt: "Accesorios para mascotas en Acción Animal" },
    { src: G + "gps-cs-s/ANWiy9SGJ688jQEQY-24VVMHn9t9VshGrGtsV1dh0X7kNnzzAUNHZhqN1xBMhJtJkllGH9kJYP5PZ735C5YP1HxhdXLsmF1YlbIL_8Q6IPFOxWDmPRNcEExpf-mGt140le2Fm90laRgd", alt: "Correas de colores en Acción Animal" },
    { src: G + "gps-cs-s/ANWiy9SIiwVeFBJqGsQUo5_zgdsKcTOYXrWdi79nsL9Dg0XNWhl3LrckSUq2_ufKzcLesm_Uugt9l56PyDzXf9h59tUrLPmS4QhIhA61PXcvZqqfRjhq98cTVKv2Y3fTG9Ul5-utjzRP", alt: "Perro en Acción Animal" },
  ],
  "critical-care": [
    { src: G + "gps-cs-s/ANWiy9RzB9enddrpAGURQRZomcrwvlI_AjjOXC2Pu46dwQ9JmqklwBladHC5nsU0d9f5k5HG5AgzxoftnmDf7O4dUvECXJN1W9Mydy6HSm_Z3f_MxRA8bAd5QZYMviSAgNix1lhQ8Ncl", alt: "Fachada de la Clínica Veterinaria Critical Care" },
    { src: G + "gps-cs-s/ANWiy9QC8g23bOiEg8EDBQPhEfwqYNz4-rJ8dYoR5fwoJqzXnVX_x6Z-Nx7-X3CUPvWRNmbLpeg4nihoJ2rkJa8VnniB3AHDMh1W4PsuUhHm-OMQUckTXqmGmEB9kCAQT0L8bOiN6VxPbA", alt: "Recepción de Critical Care" },
    { src: G + "gps-cs-s/ANWiy9SMyRYkXVbTrU-1KXTNBViaJsPdhq4_Qf3pDFCRJMGOd0Aqbr-oD19tEjHqQyG_rBe8AYcFV_OhJlewiA0dZxLqJBK8OKKNqBZHvFwNTy2ikAi6OCUjsx9lKD7zkfRifsVRDikTdw", alt: "Perro paciente en Critical Care" },
    { src: G + "gps-cs-s/ANWiy9Ra8i2nyjM7Dx4xBpX8TMW7c4o-cA4XTISiUARZplSr6yJNzYTWkHdS46YkOejGPDS74-g1nKpZNB-jdmKDbFNFlHqzwQCe6QvvHUZfE6KgZmBHkD_9DAqqX7Ds4_7aM-DqdfYX", alt: "Gato en Critical Care" },
    { src: G + "gps-cs-s/ANWiy9T9cjft6c7rSFEU4cEONrt0wrGl8YZB98Y6IY5cTvWv7QU3yc5ypcD9VjuwAhFJ8i6FfxC8ioXrh3gm08H136t-eftMnNI91opCnNMLiR77-Td0Jbz2G-oDTyEUdsBtxJttDCbq2Q", alt: "Perro en consulta en Critical Care" },
  ],
  "clinipet": [
    { src: G + "gps-cs-s/ANWiy9QoFgpL4MQiiR8KwzzFXhOLn8qEriweU4wlhmVJMBpnEhC2Tf49oj9S-9U-dEPHIjrygxZNC_avw9vN7fEaxxKnmzmphmCQElBN3dRtLmJYeeDbji61qIAdd255uWgtLRhbouDOwbQbSXo1", alt: "Fachada de Clinipet" },
    { src: G + "gps-cs-s/ANWiy9SWY4zrVK29FGyHMzsx4pOWGu7Js3frc97VW_6qcqHN0_heYj4JdlqQTIkvS2cCK2bYGoDAwScPbU1hIInGB7oDOCcRf4XLfzvQ38kgKbg2BQWcs3KCM7NfCISYdF8-TgbXL6yi", alt: "Entrada de Clinipet" },
    { src: G + "gps-cs-s/ANWiy9S_CFwTsh6wCODfTfGmJiMxZFFyhkjrIN132MqaNJSOu2g-WfS7Rkl5KVF4kCy-p2QIMLo-GkEH-s9JwmJe2h3ivMWvloPxAivPGpdarIF9uxeCazhL6g6XUGSwRYN8a9ubyEuxuoMwujY9", alt: "Perro en Clinipet" },
    { src: G + "gps-cs-s/ANWiy9RfcarSN8vjjdHu9q9kRUsyK6q8otD3LplEO4xSKWpt8PdTIujYJZBb5rF4St4dTqA8G_Md4sJHmXhkUiljBzwaJOEjhu9XzZkkRfY-2E8p8Iga6C2Zs-TFJ6N2wHSQ0pzaDy5MsAG9ZrZ2", alt: "Perro en consulta en Clinipet" },
    { src: G + "gps-cs-s/ANWiy9Q0vLBp1ixcpRPQ9SETYhPlSIH8EyAo4dd6m1clYcqfHpyYUMzAjJwEObTz_bsc9ywwCSlU2PnX1uBzB5d6Fl0LgXtbLPEsb4ioGzW2rctjQdqbK0zq3r_hBc5pkOH-r-ZYkW7BI54SA8E", alt: "Perros en Clinipet" },
  ],
  "unimed-veterinaria-24-horas": [
    { src: G + "gps-cs-s/ANWiy9TTG1qJ93KkO2XX7hpt7ytJeiEeVZAzh-W84upkoyuYaTQfgkcbGgXl4_yywyKLN_MI5cVCj9O4EaZpdPIIQbUpw0bfaMLWXZrYvm0dU9yKjonR1of4-3B6op4f-u1_58tAiscQ", alt: "Perro con los productos de Unimed Veterinaria" },
    { src: G + "gps-cs-s/ANWiy9Sl7eYAmtU_Vm9_mT-evEOAKGsWjPFZ4VPEG3xtjRRsTQstEPev-FCC5RplLVKwF5oYYVSb0SvxlZt1oBuJhm00y-ZsX6Ulhr0yeLy7ZXmNZbPJl1IR0ak27NKYiCJqI4sR4jFW", alt: "Estantería de productos en Unimed" },
    { src: G + "gps-cs-s/ANWiy9Tw5S8ZHZcTGX4_pTWEUgSZjl60LY8wevhmKLuFJFyr63ZT1SyZb23BMO-T2TF6ig_U6BaH6wbVGm1zaO746hWdewVYg0DnT5VZclNF-YOrWYhHaNZxn0r_PQT7YmpCUl0qbaBs", alt: "Perro peluqueado en Unimed" },
    { src: G + "gps-cs-s/ANWiy9T99-UyPlZnn2Yfl8vbELNmDLZ2mVYIJfkxLrE8htHIb-L4cl5qknBoQRJRe2zeuogcix6BiHRtol1P0Gqxbq3vWSISyXo5NTZP88r2qvS2O9N4ru8819qv5Qvbbfb5IcSTWFc", alt: "Perro en Unimed" },
    { src: G + "gps-cs-s/ANWiy9T2WViNyGuLhhelXUnChc--GsLq7f2RRHHgSaZiWwBRvlzaIM35qJcJElSF30rtFj6LWbEePeQRF55oIHrYc6Z51S931rSvETRNejluL2INGGhbucPujiTPbKlBqRnQIF2f29fVbQ", alt: "Gato en Unimed" },
  ],
  "jdcelllocal59": [
    { src: G + "gps-cs-s/ANWiy9RQQ1w7Tl-XrRyf0XLtyhCNLXrmN5yzdqapMAAs391ppZw6r0kN7jI6gIbmXpoYWKjPlWWmfp3yVhI7nnI2x4hFdSBypM58tJOON1ncJrAVFQxyCNbV-CLwESRJ-td6CXjznftgcA", alt: "Fachada del local JD Cell" },
    { src: G + "gps-cs-s/ANWiy9SwJm7d7Qik7YJ7QUGUFsFOLqhxgoeDseaRdmzOz23E90J5m0emIilr5B-hftmut_BEXv3SGljh6yirNZk87GxlCfEGJlnIUeh0wTjdxEi47iU9pBOzByepZ6RD2kwU6yoek4FW", alt: "Interior del local JD Cell" },
    { src: G + "gps-cs-s/ANWiy9RSib6BV6MYLH_EPXQr4GZLjflTBL-2WpNnJczYC8cBm7FZ9FjMi-RcQjXVf42PPf-e6V3cA6_xIOYlKjCuhLEXuCglBtytrSyXTEnAtPBjAgL3MVMVJowOuXgUwxQg-flHq6mlJnMIEWo5", alt: "Celulares en JD Cell" },
    { src: G + "gps-cs-s/ANWiy9T2g5CPBpJOY9z10iLN_7mXiDIfiLRLqeizoeFt3PyrqC6akS3S7jXCG0YSRBMF-0va3mUxw1MAEG4PhSwhNAK_Fmmb7yzmJjX7qXQF2jGjTTIzp15ino7vw9SoMlXZaYn2P9NC", alt: "Vitrina de JD Cell" },
    { src: G + "gps-cs-s/ANWiy9SlDmoCUZglf_IyqKEx7tzL1G49QaXwlzqlUBWihSVEb0sBCOZxqa2c1Qwkyh9AIKv9azqY8TA_a9QLKgaKlmys-eD1p4q7vMvaBX4v5B9tGuGTYZjnYd9a0ztRjcZNW8kN57XsMyYe5NBw", alt: "Celulares en JD Cell" },
  ],
};

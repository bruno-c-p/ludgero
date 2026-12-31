import focus from './focus.js'; import gol from './gol.js'; import fusca from './fusca.js'; import opala from './opala.js'; import hilux from './hilux.js'; import xre from './xre.js'; import motorizada from './motorizada.js'; import eletrica from './eletrica.js'; import biz from './biz.js'; import p307 from './p307.js'; import sandero from './sandero.js'; import onix from './onix.js';
import titan from './titan.js'; import cg160 from './cg160.js'; import bros from './bros.js'; import ybr from './ybr.js'; import twister from './twister.js'; import lander from './lander.js'; import hornet from './hornet.js'; import rd350 from './rd350.js'; import cb400 from './cb400.js';
import golq from './golq.js'; import kombi from './kombi.js'; import saveiro from './saveiro.js'; import santana from './santana.js'; import parati from './parati.js'; import voyage from './voyage.js'; import passat from './passat.js';
import uno from './uno.js'; import strada from './strada.js'; import palio from './palio.js'; import f147 from './f147.js'; import tempra from './tempra.js';
import chevette from './chevette.js'; import corsa from './corsa.js'; import monza from './monza.js'; import kadett from './kadett.js'; import omega from './omega.js'; import d20 from './d20.js'; import celta from './celta.js'; import astra from './astra.js'; import vectra from './vectra.js'; import s10 from './s10.js';
import c3 from './c3.js';
import escort from './escort.js'; import delrey from './delrey.js'; import corcel from './corcel.js'; import fiesta from './fiesta.js'; import ecosport from './ecosport.js'; import civic from './civic.js'; import corolla from './corolla.js'; import hb20 from './hb20.js';
import l1113 from './l1113.js'; import mb608 from './mb608.js'; import mb710 from './mb710.js'; import l1620 from './l1620.js'; import accelo from './accelo.js'; import atego from './atego.js'; import actros from './actros.js'; import delivery from './delivery.js'; import worker from './worker.js'; import constel from './constel.js'; import f4000 from './f4000.js'; import cargo from './cargo.js'; import fh540 from './fh540.js'; import vm290 from './vm290.js'; import sc113 from './sc113.js'; import sc111 from './sc111.js'; import r450 from './r450.js'; import daily from './daily.js'; import xf530 from './xf530.js'; import hr from './hr.js';
export const FROTA = {
  focus, gol, fusca, opala, hilux, xre, motorizada, eletrica, biz, p307, sandero, onix,
  titan, cg160, bros, ybr, twister, lander, hornet, rd350, cb400,
  golq, kombi, saveiro, santana, parati, voyage, passat,
  uno, strada, palio, f147, tempra,
  chevette, corsa, monza, kadett, omega, d20, celta, astra, vectra, s10,
  c3,
  escort, delrey, corcel, fiesta, ecosport, civic, corolla, hb20,
  l1113, mb608, mb710, l1620, accelo, atego, actros, delivery, worker, constel, f4000, cargo, fh540, vm290, sc113, sc111, r450, daily, xf530, hr,
};
for (const k in FROTA) if (FROTA[k].motor) FROTA[k].som ||= k;

import {
  AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, ViewChild, computed, signal
} from '@angular/core';
import { SeatStatusDirective } from '../../directives/seat-status.directive';
import { AISLE_BEFORE_COL, MAX_SEATS_PER_BOOKING, SEAT_COLS, SEAT_ROWS, SeatStatus, seatId } from '../../utils/seating';

let nextId = 0;

interface Sightline { x1: number; y1: number; x2: number; y2: number; }

/**
 * COMPOSANT IMBRIQUÉ : le plan de salle interactif (utilisé dans l'accueil et la page détail).
 *
 * - @Input bookedSeats / selectedSeats / limitHit / compact : données fournies par le parent ;
 * - @Output seatToggled : prévient le parent quand on clique sur une place ;
 * - utilise la directive personnalisée [appSeatStatus] pour le style de chaque place ;
 * - signals + computed pour l'aperçu de la vue depuis la place ;
 * - les flèches du clavier passent d'une place à l'autre.
 */
@Component({
  selector: 'app-seat-map',
  standalone: true,
  imports: [SeatStatusDirective],
  templateUrl: './seat-map.component.html'
})
export class SeatMapComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() bookedSeats: string[] = [];
  @Input() selectedSeats: string[] = [];
  @Input() limitHit = false;
  /** Version plus compacte, pour le hero de l'accueil qui doit tenir sur un écran. */
  @Input() compact = false;
  @Output() seatToggled = new EventEmitter<string>();

  @ViewChild('hall', { static: true }) hall!: ElementRef<HTMLElement>;
  @ViewChild('stage', { static: true }) stage!: ElementRef<HTMLElement>;

  readonly rows = SEAT_ROWS;
  readonly cols = SEAT_COLS;
  readonly aisle = AISLE_BEFORE_COL;
  readonly max = MAX_SEATS_PER_BOOKING;
  readonly seatId = seatId;
  readonly headingId = `seat-map-${nextId++}`;

  /** Place survolée (souris ou clavier) ; à défaut, la dernière place choisie. */
  readonly hovered = signal<string | null>(null);
  private readonly selectedSig = signal<string[]>([]);
  readonly preview = computed(() => this.hovered() ?? this.selectedSig().at(-1) ?? null);
  readonly lines = signal<Sightline[]>([]);
  readonly box = signal({ w: 0, h: 0 });

  private resizeObs?: ResizeObserver;
  private frame = 0;

  ngOnChanges(): void {
    this.selectedSig.set(this.selectedSeats);
    this.scheduleLines();
  }

  ngAfterViewInit(): void {
    this.resizeObs = new ResizeObserver(() => this.scheduleLines());
    this.resizeObs.observe(this.hall.nativeElement);
    this.scheduleLines();
  }

  ngOnDestroy(): void {
    this.resizeObs?.disconnect();
    cancelAnimationFrame(this.frame);
  }

  statusOf(id: string): SeatStatus {
    if (this.bookedSeats.includes(id)) return 'booked';
    if (this.selectedSeats.includes(id)) return 'selected';
    return 'available';
  }

  /** Position de la place par rapport au centre du rang, allée comprise (-3 … 3). */
  offset(col: number): number {
    const slot = col >= this.aisle ? col + 0.5 : col - 0.5;
    return slot - (this.cols.length + 1) / 2;
  }

  /** Les rangs forment un arc pour que chaque place regarde la scène. */
  curve(col: number): string {
    const d = this.offset(col);
    return `translateY(${-(d * d) * 2.2}px) rotate(${-d * 4}deg)`;
  }

  onToggle(id: string): void {
    if (!this.bookedSeats.includes(id)) {
      this.seatToggled.emit(id);
    }
  }

  /** Flèches du clavier : on passe à la place voisine, en sautant les places prises. */
  onKey(e: KeyboardEvent, rowIdx: number, colIdx: number): void {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0]
    };
    const step = moves[e.key];
    if (!step) return;
    e.preventDefault();
    let r = rowIdx + step[0];
    let c = colIdx + step[1];
    while (r >= 0 && r < this.rows.length && c >= 0 && c < this.cols.length) {
      const btn = this.hall.nativeElement.querySelector<HTMLButtonElement>(
        `[data-seat="${seatId(this.rows[r], this.cols[c])}"]`
      );
      if (btn && !btn.disabled) {
        btn.focus();
        this.hovered.set(btn.dataset['seat'] ?? null);
        return;
      }
      r += step[0];
      c += step[1];
    }
  }

  // ---- Aperçu de la vue ----------------------------------------------------

  rowIndex(id: string): number {
    return this.rows.indexOf(id[0] as (typeof SEAT_ROWS)[number]);
  }

  colOf(id: string): number {
    return Number(id.slice(1));
  }

  viewLabel(id: string): string {
    const d = Math.abs(this.offset(this.colOf(id)));
    if (d <= 1) return 'Vue centrale';
    if (d <= 2) return 'Légèrement de côté';
    return 'Vue latérale';
  }

  depthLabel(id: string): string {
    const i = this.rowIndex(id);
    if (i === 0) return 'Premier rang, personne devant vous';
    return `${i} rang${i > 1 ? 's' : ''} devant vous`;
  }

  readonly headRows = [0, 1, 2];
  readonly headCols = [-3, -2, -1, 0, 1, 2, 3];

  /** La scène vue depuis la place : plus petite au fond, inclinée sur les côtés. */
  stageTransform(id: string | null): string {
    const i = id ? this.rowIndex(id) : 2;
    const d = id ? this.offset(this.colOf(id)) : 0;
    const w = 118 - i * 16;
    const h = 22 - i * 2;
    return `translate(${80 - d * 7}px, ${14 + i * 4}px) skewY(${d * 2}deg) scale(${w / 118}, ${h / 22})`;
  }

  /** Les têtes des rangs de devant se décalent quand on se déplace dans le rang. */
  headShift(id: string | null, row: number): string {
    const d = id ? this.offset(this.colOf(id)) : 0;
    return `translateX(${-d * 0.6 * (22 - row * 4)}px)`;
  }

  headPath(row: number, k: number): string {
    const y = 78 - row * 9;
    const r = 7 - row * 1.4;
    const x = 80 + k * (22 - row * 4);
    return `M${x - r} ${y} a${r} ${r} 0 0 1 ${r * 2} 0 Z`;
  }

  /** On garde l'aperçu tant que le focus reste dans la salle ; on l'efface quand il en sort. */
  onFocusOut(e: FocusEvent): void {
    const next = e.relatedTarget as Node | null;
    if (!next || !(e.currentTarget as HTMLElement).contains(next)) this.hovered.set(null);
  }

  // ---- Lignes de vue ---------------------------------------------------------

  private scheduleLines(): void {
    if (!this.hall) return;
    cancelAnimationFrame(this.frame);
    // Deux images d'attente : on laisse les places se positionner avant de mesurer.
    this.frame = requestAnimationFrame(() => (this.frame = requestAnimationFrame(() => this.measure())));
  }

  private measure(): void {
    const host = this.hall.nativeElement.parentElement;
    if (!host) return;
    const base = host.getBoundingClientRect();
    const st = this.stage.nativeElement.getBoundingClientRect();
    const sx = st.left + st.width / 2 - base.left;
    const sy = st.bottom - base.top;
    this.box.set({ w: base.width, h: base.height });
    this.lines.set(
      this.selectedSeats
        .map((id) => this.hall.nativeElement.querySelector(`[data-seat="${id}"]`))
        .filter((el): el is HTMLElement => !!el)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x1: r.left + r.width / 2 - base.left, y1: r.top - base.top, x2: sx, y2: sy };
        })
    );
  }
}

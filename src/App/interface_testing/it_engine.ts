import * as WebGL from "./../../WebGL/globals";

import Button = WebGL.Interface.Button;
import Point2D = WebGL.Geometry.Base.Point2D;
import Window = WebGL.Interface.InternalWindow;
import { colour } from "../../WebGL/Shaders/Fragment/Source/fragment_source";


type Int32 = number;
type Float = number;

const theme: WebGL.Interface.Theme.InterfaceTheme = {
  primary: WebGL.Colour.ColourUtils.fromHex("40EB9E"),
  secondary: WebGL.Colour.ColourUtils.fromHex("4fb286"),
  tertiary: WebGL.Colour.ColourUtils.fromHex("77FFC2"),
  background: WebGL.Colour.ColourUtils.fromHex("3c896d"),
  secondary_background: WebGL.Colour.ColourUtils.fromHex("266C52"),
  close: WebGL.Colour.ColourUtils.fromHex("546d64"),
  close_hover: WebGL.Colour.ColourUtils.fromHex("CC1212"),
}


export class InteractableTriangle{
  point_size: Float;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  triangle: WebGL.Geometry.Triangle.Triangle;
  hovered: Int32 | undefined;
  dragged: boolean;
  constructor(p1: Point2D, p2: Point2D, p3: Point2D){
    this.point_size = 10;
    this.p1 = p1;
    this.p2 = p2;
    this.p3 = p3;
    this.triangle = new WebGL.Geometry.Triangle.Triangle(this.p1, this.p2, this.p3);
    this.dragged = false;
  }
  onMouseMove(mouse: Point2D){
    if(this.dragged && this.hovered != undefined){
      //move point
      switch(this.hovered){
        case 1:
          this.p1 = mouse.copy();
          this.triangle.p1 = this.p1;
          break;
        case 2: 
          this.p2 = mouse.copy();
          this.triangle.p2 = this.p2;
          break;
        case 3:
          this.p3 = mouse.copy();
          this.triangle.p3 = this.p3;
          break;
      }
    }
    this.hovered = undefined;
    if(this.p1.distance(mouse) < this.point_size){
      this.hovered = 1;
    }else if(this.p2.distance(mouse) < this.point_size){
      this.hovered = 2;
    }else if(this.p3.distance(mouse) < this.point_size){
      this.hovered = 3;
    }
  }
  onMouseDown(mouse: Point2D){
    if(this.hovered != undefined){
      this.dragged = true;
    }
  }
  onMouseUp(){
    this.dragged = false;
  }
  getDrawPoints(){
    return this.triangle.toDrawPointArray();
  }
  drawPoints(vp: WebGL.Matrix.TransformationMatrix3x3, shader: WebGL.Shader.MVPCircleOnlyProgram){
    shader.use();
    shader.setCentre(0.5, 0.5);
    shader.setRadius(0.5);
    shader.setCircleColourFromColourRGB(WebGL.Colour.ColourUtils.blue());
    WebGL.WebGL.enableBlend();
    const p1_model = WebGL.WebGL.rectangleModel(this.p1.x, this.p1.y, this.point_size, this.point_size);
    shader.setMvp(vp.multiplyCopy(p1_model));
    WebGL.Shapes.CenterQuad.draw();

    const p2_model = WebGL.WebGL.rectangleModel(this.p2.x, this.p2.y, this.point_size, this.point_size);
    shader.setMvp(vp.multiplyCopy(p2_model));
    WebGL.Shapes.CenterQuad.draw();

    const p3_model = WebGL.WebGL.rectangleModel(this.p3.x, this.p3.y, this.point_size, this.point_size);
    shader.setMvp(vp.multiplyCopy(p3_model));
    WebGL.Shapes.CenterQuad.draw();

    WebGL.WebGL.disableBlend();
  }
}

class ExampleScroll extends WebGL.Interface.ScrollInterfaceElement.ScrollInterfaceElement{
  draw(vp: WebGL.Matrix.TransformationMatrix3x3, colour_shader: WebGL.Shader.MVPColourProgram, bg_colour: WebGL.Colour.ColourRGB){
    super.draw(vp, colour_shader, bg_colour);
    const x = this.contentOffsetX();
    const y = this.contentOffsetY();
    this.enableScissors();
    //console.log("a");
    WebGL.WebGL.drawColourRect(vp, colour_shader, x+10, y+10, 322, 22, WebGL.Colour.ColourUtils.red());
    this.disableScissors();
  }
}

export class ITEngine extends WebGL.App.BaseEngine{
  global_mouse: Point2D;
  button: Button.BasicButton;
  toggle_button: Button.ToggleButton;

  vwindow: ExampleVerticalScrollWindow;
  hwindow: Window.HorizontalScrollInternalWindow;
  windows: Window.WindowCollection;

  triangle: InteractableTriangle;

  hex_grid: WebGL.Grid.Hexagon.HexagonGrid;
  tri_grid: WebGL.Grid.Triangle.TriangleGrid;

  vector: WebGL.Geometry.Base.Vector;

  test_triangle: WebGL.Geometry.Base.Point2D[];
  hover_hex: WebGL.Grid.Generic.Coordinate | undefined;

  graph_test: ExampleGraph;
  test_label: WebGL.Interface.TextInput.EditableLabel;

  scroll_interface: ExampleScroll;

  hue_strip: WebGL.Interface.Colour.HuePicker;
  colour_1: WebGL.Colour.ColourRGB;

  lumo_rect: WebGL.Interface.Colour.SaturationLuminosityRect;

  colour_picker: WebGL.Interface.Colour.ColourPicker;

  chosen_colour: WebGL.Colour.ColourRGB;

  vertical_slider: WebGL.Interface.Slider.VerticalSlider;
  hori_slider: WebGL.Interface.Slider.HorizontalSlider;

  last_time: Float;

  constructor(){
    super();
    this.global_mouse = new Point2D(0, 0);
    this.button = new Button.BasicButton(10, 10, 50, 15, 10);
    this.button.text = "But";
    this.button.setTheme(theme);

    this.toggle_button = new Button.ToggleButton(70, 10, 70, 15, 10);
    this.toggle_button.on_text = "I'm On";
    this.toggle_button.off_text = "I'm Off";
    this.toggle_button.setTheme(theme);

    this.vwindow = new ExampleVerticalScrollWindow(100, 100, 150, 150, 200, 200, 10);
    this.vwindow.setTheme(theme);
    this.vwindow.can_resize = true;

    this.hwindow = new Window.HorizontalScrollInternalWindow(300, 300, 80, 80, 200, 200, 10);
    this.hwindow.setTheme(theme);

    this.windows = new Window.WindowCollection();
    this.windows.addWindow(this.vwindow);
    this.windows.addWindow(this.hwindow);

    this.triangle = new InteractableTriangle(new Point2D(10, 10), new Point2D(10, 100), new Point2D(100, 100));
    //console.log(this.windows);
    
    
    this.hex_grid = new WebGL.Grid.Hexagon.HexagonGrid(4,4, WebGL.Grid.Hexagon.HexOrientationEnum.Flat);
    this.hex_grid.setLayout({
      side: 50,
      x: 100,
      y: 100
    });

    this.tri_grid = new WebGL.Grid.Triangle.TriangleGrid(10,6, 
      WebGL.Grid.Triangle.TriangleGridOrientationEnum.HorizontalFlats);

    this.tri_grid.orientation = 0;
    this.tri_grid.setLayout({
      side: 45,
      x: 100,
      y: 100
    });

    this.vector = new WebGL.Geometry.Base.Vector(1, Math.sqrt(3));
    this.test_triangle = [];

    this.graph_test = new ExampleGraph();

    this.scroll_interface = new ExampleScroll(80, 500, 300, 200, 500, 400);
    this.test_label = new WebGL.Interface.TextInput.EditableLabel(20, 300, 100, 30, "HI");

    this.vertical_slider = new WebGL.Interface.Slider.VerticalSlider(300, 80, 5, 100, 10);
    this.hori_slider = new WebGL.Interface.Slider.HorizontalSlider(300, 50, 200, 5, 10);
    
    this.hue_strip = new WebGL.Interface.Colour.HuePicker(150, 50, 100, 20);
    this.last_time = 0;

    this.colour_1 = WebGL.Colour.ColourUtils.red();
    this.chosen_colour = WebGL.Colour.ColourUtils.white();

    this.colour_picker = new WebGL.Interface.Colour.ColourPicker(20, 140, 100, 20, 80);

    this.lumo_rect = new WebGL.Interface.Colour.SaturationLuminosityRect(150, 10, 100, 40);
  }
  update(t: number): void {
    const dt = t - this.last_time;
    WebGL.Interface.TextInput.TextGlobals.update(dt);
    this.last_time = t;
  }
  protected handleMouseMove(ev: MouseEvent): void {
    this.global_mouse = new Point2D(ev.clientX, ev.clientY);

    this.button.onMouseMove(this.global_mouse);
    this.toggle_button.updateMouse(this.global_mouse);
    //this.vwindow.onMouseMove(this.global_mouse);
    //this.hwindow.onMouseMove(this.global_mouse);

    this.windows.onMouseMove(this.global_mouse);

    let cursor = "default";
    const vstate = this.vwindow.getCursorState();
    if(vstate != "default"){
      cursor = vstate;
    }
    const hstate = this.hwindow.getCursorState();
    if(hstate != "default"){
      cursor = hstate;
    }
    WebGL.WebGL.setCursor(cursor);
    this.triangle.onMouseMove(this.global_mouse);

    const d = this.vector.dot(new WebGL.Geometry.Base.Vector(ev.clientY-100, ev.clientX-100));
    //console.log((d*0.01)/Math.sqrt(3));

    //this.hex_grid.pointToHexCoord(this.global_mouse);

    const coord = this.tri_grid.pointToTriCoord(this.global_mouse);
    if(coord != undefined){
      this.test_triangle = this.tri_grid.getTrianglePoints(coord.x, coord.y);
    }

    this.hover_hex = this.hex_grid.pointToHexCoord(this.global_mouse);
    this.scroll_interface.onMouseMove(this.global_mouse);
    this.test_label.onMouseMove(this.global_mouse);
    this.hue_strip.onMouseMove(this.global_mouse);

    const colour = this.hue_strip.toRGB();
    this.colour_1 = colour;

    this.lumo_rect.onMouseMove(this.global_mouse);
    //this.chosen_colour = this.lumo_rect.sl_colour;

    this.colour_picker.onMouseMove(this.global_mouse);
    this.chosen_colour = this.colour_picker.getColour();

    this.hori_slider.onMouseMove(this.global_mouse);
    this.vertical_slider.onMouseMove(this.global_mouse);
  }
  protected handleMouseDown(ev: MouseEvent): void {
    this.button.onMouseDown();
    this.toggle_button.mouseDown();
    //this.vwindow.onMouseDown(this.global_mouse);
    //this.hwindow.onMouseDown(this.global_mouse);
    this.windows.onMouseDown(this.global_mouse);
    this.triangle.onMouseDown(this.global_mouse);
    this.scroll_interface.onMouseDown(this.global_mouse);
    this.test_label.onMouseDown(this.global_mouse);
    this.hue_strip.onMouseDown(this.global_mouse);
    this.lumo_rect.onMouseDown(this.global_mouse);
    //this.chosen_colour = this.lumo_rect.sl_colour;
    this.colour_picker.onMouseDown(this.global_mouse);
    this.chosen_colour = this.colour_picker.getColour();

    this.hori_slider.onMouseDown(this.global_mouse);
    this.vertical_slider.onMouseDown(this.global_mouse);
  }
  protected handleMouseUp(ev: MouseEvent): void {
    this.button.onMouseUp();
    this.toggle_button.mouseUp();
    //this.vwindow.onMouseUp();
    //this.hwindow.onMouseUp();
    this.windows.onMouseUp();
    this.triangle.onMouseUp();
    this.scroll_interface.onMouseUp();
    this.test_label.onMouseUp();
    this.hue_strip.onMouseUp();
    this.lumo_rect.onMouseUp();

    this.colour_picker.onMouseUp();
    
    this.hori_slider.onMouseUp(this.global_mouse);
    this.vertical_slider.onMouseUp(this.global_mouse);
  }
  protected handleScrollWheel(ev: WheelEvent): void {
    //this.vwindow.onScrollWheel(ev);
    this.windows.onScrollWheel(ev);
  }
  protected handleKeyDown(ev: KeyboardEvent): void {
    this.test_label.onKeyDown(ev);
  }
}

class ExampleVerticalScrollWindow extends Window.VerticalStrollInternalWindow{
  drawContent(vp: WebGL.Matrix.TransformationMatrix3x3, colour_shader: WebGL.Shader.MVPColourProgram){
    if(this.visible){
      const x = this.contentOffsetX();
      const y = this.contentOffsetY();
      this.enableScissors();
      WebGL.WebGL.drawColourRect(vp, colour_shader, x+10, y+10, 10, 10, WebGL.Colour.ColourUtils.red());
      this.disableScissors();
    }
  }
}


class ExampleGraph extends WebGL.Interface.InterfaceElement.InterfaceElement {
  equation: WebGL.Geometry.Equations.LineABC;
  saw: WebGL.Geometry.Waves.Sawtooth;
  sine: WebGL.Geometry.Waves.Sine;
  square: WebGL.Geometry.Waves.Square;
  tri: WebGL.Geometry.Waves.Triangle;
  combined: WebGL.Geometry.Waves.CombinedWave;
  draw_graph: WebGL.Geometry.Graph.DrawGraph;
  constructor(){
    super(400, 50, 400, 400);
    this.equation = new WebGL.Geometry.Equations.LineABC(2, 1.2, 3.1);
    this.draw_graph = new WebGL.Geometry.Graph.DrawGraph(this.x, this.y, this.width, this.height, -10, -10, 20, 20);
    this.saw = new WebGL.Geometry.Waves.Sawtooth(0.25, 1, 0);
    this.sine = new WebGL.Geometry.Waves.Sine(2, 2, 0.5);
    this.square = new WebGL.Geometry.Waves.Square(0.5, 1,0);
    this.tri = new WebGL.Geometry.Waves.Triangle(0.5, 1, 0);
    this.combined = new WebGL.Geometry.Waves.CombinedWave();
    this.combined.addWave(this.sine);
    //this.combined.addWave(this.saw);
    this.combined.addWave(this.square);
  }
  draw(vp: WebGL.Matrix.TransformationMatrix3x3, colour_shader: WebGL.Shader.MVPColourProgram,
    circle_shader: WebGL.Shader.MVPCircleOnlyProgram
  ){
    super.drawBackground(vp, colour_shader, WebGL.Colour.ColourUtils.green());

    this.draw_graph.drawGraphGrid(vp, colour_shader, circle_shader);
    //this.draw_graph.drawLineEquation(vp, this.equation, 2, colour_shader, WebGL.Colour.ColourUtils.blue());
    //this.draw_graph.drawSine(vp, this.sine, 2, colour_shader, WebGL.Colour.ColourUtils.blue());
    //this.draw_graph.drawSaw(vp, this.saw, 2, colour_shader, WebGL.Colour.ColourUtils.blue());
    this.draw_graph.drawSquare(vp, this.square, 2, colour_shader, WebGL.Colour.ColourUtils.pink());
    this.draw_graph.drawTriangle(vp, this.tri, 2, colour_shader, WebGL.Colour.ColourUtils.blue());
    //this.draw_graph.drawSquareTest(vp, this.square, 2, colour_shader, WebGL.Colour.ColourUtils.blue());
    //this.draw_graph.drawSawTest(vp, this.saw, 2, colour_shader, WebGL.Colour.ColourUtils.cyan());
    this.draw_graph.drawCombinedWave(vp, this.combined, 2, colour_shader, WebGL.Colour.ColourUtils.red(), 12);
  }
}
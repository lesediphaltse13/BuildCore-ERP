using BuildCore.Api.Data;
using BuildCore.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EquipmentController : ControllerBase
{
    private readonly AppDbContext _context;
    public EquipmentController(AppDbContext context) { _context = context; }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Equipment>>> GetAll() => await _context.Equipment.ToListAsync();

    [HttpGet("{id}")] public async Task<ActionResult<Equipment>> GetById(int id)
    {
        var item = await _context.Equipment.FindAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Equipment>> Create(Equipment item)
    {
        _context.Equipment.Add(item);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id}")] public async Task<IActionResult> Update(int id, Equipment item)
    {
        if (id != item.Id) return BadRequest();
        _context.Entry(item).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id)
    {
        var item = await _context.Equipment.FindAsync(id);
        if (item == null) return NotFound();
        _context.Equipment.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
